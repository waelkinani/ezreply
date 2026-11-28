import type { Env } from "./env";
import { GraphError, describeFetchError, type GraphClient } from "./graph";
import { log as defaultLog } from "./log";
import { findRule, type CompiledRule } from "./rules";
import type { Store } from "./store";
import type { CommentEvent, Config, LogEntry, Result } from "./types";
import { parseEvents } from "./events";

const CLAIM_TTL_SEC = 8 * 24 * 3600; // a bit longer than Meta's 7 day private reply window
const MAX_ATTEMPTS = 3;

export interface Deps {
  store: Store;
  graph: Pick<GraphClient, "privateReply" | "publicReply">;
  config: Config;
  rules: CompiledRule[];
  env: Env;
  now?: () => number;
  log?: (e: LogEntry) => void;
}

/** Pick a public reply without storing anything: same comment always gets the same one. */
export function pickPublicReply(list: string[], commentId: string): string {
  let h = 0;
  for (let i = 0; i < commentId.length; i++) h = (h * 31 + commentId.charCodeAt(i)) >>> 0;
  return list[h % list.length];
}

function isOwn(ev: CommentEvent, env: Env): boolean {
  const ownIds = [ev.accountId, env.igAccountId, env.pageId].filter(Boolean);
  if (ev.fromId && ownIds.includes(ev.fromId)) return true;
  if (ev.fromUsername && env.igUsername && ev.fromUsername.toLowerCase() === env.igUsername) return true;
  return false;
}

export async function processEvent(ev: CommentEvent, d: Deps): Promise<Result> {
  const log = d.log ?? defaultLog;
  const now = d.now ?? Date.now;
  const base = { platform: ev.platform, commentId: ev.commentId } as const;
  const done = (r: Omit<Result, "platform" | "commentId">): Result => {
    const res: Result = { ...base, ...r };
    if (res.outcome !== "no_match") {
      log({
        event: "comment",
        platform: res.platform,
        commentId: res.commentId,
        mediaId: ev.mediaId,
        ruleId: res.ruleId,
        outcome: res.outcome,
        code: res.code,
        httpStatus: res.httpStatus,
        subcode: res.subcode,
        errName: res.errName,
        cause: res.cause,
        publicReply: res.publicReply,
      });
    }
    return res;
  };

  if (isOwn(ev, d.env)) return done({ outcome: "own_comment" });
  if (ev.isReply && d.config.ignoreReplies) return done({ outcome: "reply_ignored" });

  const rule = findRule(d.rules, ev.platform, ev.mediaId, ev.text);
  if (!rule) return done({ outcome: "no_match" });

  // One DM per comment, even when Meta delivers the same webhook twice.
  // Dry run uses its own keys, so test runs never block real sending later.
  const key = d.env.dryRun ? `dry:${ev.commentId}` : ev.commentId;
  const claimed = await d.store.claim(key, CLAIM_TTL_SEC);
  if (!claimed) return done({ outcome: "duplicate", ruleId: rule.id });

  // Stay under Meta's 750 per hour guidance.
  const bucket = Math.floor(now() / 3_600_000);
  const used = await d.store.bumpHour(ev.accountId, bucket);
  if (used > d.env.hourlyLimit) {
    await d.store.release(key);
    return done({ outcome: "deferred_rate_limit", ruleId: rule.id });
  }

  if (d.env.dryRun) return done({ outcome: "dry_run", ruleId: rule.id });

  try {
    await d.graph.privateReply(ev.commentId, rule);
  } catch (err) {
    const code = err instanceof GraphError ? err.code : undefined;
    const diag =
      err instanceof GraphError
        ? { httpStatus: err.status, subcode: err.subcode, errName: err.errName, cause: err.cause }
        : { errName: err instanceof Error ? describeFetchError(err).errName : undefined };
    if (err instanceof GraphError && err.transient) {
      const attempts = await d.store.bumpAttempts(key, CLAIM_TTL_SEC);
      if (attempts < MAX_ATTEMPTS) {
        await d.store.release(key);
        return done({ outcome: "retry", ruleId: rule.id, code, ...diag });
      }
    }
    // Permanent problem (for example an expired token) or too many attempts: do not retry forever.
    return done({ outcome: "failed", ruleId: rule.id, code, ...diag });
  }

  let publicReply: Result["publicReply"] = "skipped";
  if (rule.publicReplies && rule.publicReplies.length > 0) {
    try {
      await d.graph.publicReply(ev.platform, ev.commentId, pickPublicReply(rule.publicReplies, ev.commentId));
      publicReply = "sent";
    } catch {
      publicReply = "failed"; // the DM already went out, so this is not an error for the whole job
    }
  }
  return done({ outcome: "sent", ruleId: rule.id, publicReply });
}

export interface HandleResult {
  results: Result[];
  /** True if Meta should resend this webhook later. */
  retry: boolean;
}

export async function handlePayload(payload: unknown, d: Deps): Promise<HandleResult> {
  const events = parseEvents(payload);
  const results: Result[] = [];
  for (const ev of events) {
    results.push(await processEvent(ev, d));
  }
  const retry = results.some((r) => r.outcome === "retry" || r.outcome === "deferred_rate_limit");
  return { results, retry };
}
