import type { Platform, Rule } from "./types";

/** Meta error codes that usually clear up by themselves (rate limits, temporary faults). Best effort list. */
const TRANSIENT_CODES = new Set([1, 2, 4, 17, 32, 341, 613]);

export class GraphError extends Error {
  constructor(
    public status: number,
    public code?: number,
    public subcode?: number,
    /** For status 0 only: the kind of error (for example TypeError or TimeoutError). Never the message text. */
    public errName?: string,
    /** For status 0 only: a short system code such as ECONNRESET. Never the message text. */
    public cause?: string,
  ) {
    // Deliberately no Meta message text in here, to keep logs free of user data.
    super(`Graph request failed (status ${status}, code ${code ?? "none"})`);
  }
  get transient(): boolean {
    if (this.status === 0 || this.status >= 500 || this.status === 429) return true;
    if (this.code !== undefined) {
      if (TRANSIENT_CODES.has(this.code)) return true;
      if (this.code >= 80000 && this.code <= 80014) return true;
    }
    return false;
  }
}

/** Keeps only a short, safe label from a fetch failure. No message text, so nothing sensitive can leak. */
export function describeFetchError(err: unknown): { errName?: string; cause?: string } {
  const safe = (v: unknown, max: number) =>
    typeof v === "string" && /^[A-Za-z0-9_.-]+$/.test(v) ? v.slice(0, max) : undefined;
  const e = err as { name?: unknown; cause?: { code?: unknown; name?: unknown } } | null;
  return {
    errName: safe(e?.name, 40),
    cause: safe(e?.cause?.code, 40) ?? safe(e?.cause?.name, 40),
  };
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface GraphConfig {
  token: string;
  pageId: string;
  version: string;
  fetchImpl?: FetchLike;
}

// The whole webhook call must finish within 30 seconds, so the two calls share that budget.
const PRIVATE_REPLY_TIMEOUT_MS = 20_000;
const PUBLIC_REPLY_TIMEOUT_MS = 8_000;

const MAX_TEXT = 640; // button template text limit
const MAX_TITLE = 20;

export function buildMessage(rule: Rule, style: "button" | "text" = rule.linkStyle ?? "button") {
  const text = rule.message.slice(0, MAX_TEXT);
  if (!rule.url) return { text: rule.message };
  if (style === "text") return { text: `${rule.message}\n${rule.url}` };
  return {
    attachment: {
      type: "template",
      payload: {
        template_type: "button",
        text,
        buttons: [{ type: "web_url", url: rule.url, title: (rule.buttonTitle ?? "Open link").slice(0, MAX_TITLE) }],
      },
    },
  };
}

export class GraphClient {
  private f: FetchLike;
  constructor(private cfg: GraphConfig) {
    this.f = cfg.fetchImpl ?? ((i, n) => fetch(i, n));
  }

  private async post(path: string, body: unknown, timeoutMs: number): Promise<void> {
    const url = `https://graph.facebook.com/${this.cfg.version}/${path}`;
    let res: Response;
    try {
      res = await this.f(url, {
        method: "POST",
        headers: {
          // The token travels in a header, never in the URL.
          Authorization: `Bearer ${this.cfg.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (err) {
      const d = describeFetchError(err);
      throw new GraphError(0, undefined, undefined, d.errName, d.cause);
    }
    if (!res.ok) {
      let code: number | undefined;
      let subcode: number | undefined;
      try {
        const j = (await res.json()) as { error?: { code?: number; error_subcode?: number } };
        code = j.error?.code;
        subcode = j.error?.error_subcode;
      } catch {
        // ignore body parse problems
      }
      throw new GraphError(res.status, code, subcode);
    }
  }

  /** One private reply (DM) to a comment. Works the same for Instagram and Facebook Page comments. */
  async privateReply(commentId: string, rule: Rule): Promise<void> {
    const style = rule.linkStyle ?? "button";
    const path = `${this.cfg.pageId}/messages`;
    try {
      await this.post(path, { recipient: { comment_id: commentId }, message: buildMessage(rule, style) }, PRIVATE_REPLY_TIMEOUT_MS);
    } catch (err) {
      // If the button card is rejected as invalid, nothing was delivered, so retry once as plain text.
      if (err instanceof GraphError && style === "button" && rule.url && err.code === 100 && !err.transient) {
        await this.post(path, { recipient: { comment_id: commentId }, message: buildMessage(rule, "text") }, PRIVATE_REPLY_TIMEOUT_MS);
        return;
      }
      throw err;
    }
  }

  /** Public reply under the comment. Instagram uses /replies, Facebook uses /comments. */
  async publicReply(platform: Platform, commentId: string, message: string): Promise<void> {
    const edge = platform === "instagram" ? "replies" : "comments";
    await this.post(`${commentId}/${edge}`, { message }, PUBLIC_REPLY_TIMEOUT_MS);
  }
}
