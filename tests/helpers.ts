import { loadEnv } from "../src/lib/env";
import type { Deps } from "../src/lib/handler";
import { compileRules, validateConfig } from "../src/lib/rules";
import { MemoryStore } from "../src/lib/store";
import type { LogEntry } from "../src/lib/types";

export function makeTestDeps(over: Partial<Deps> & { envSrc?: Record<string, string> } = {}) {
  const logs: LogEntry[] = [];
  const calls = { private: [] as string[], publicReplies: [] as Array<[string, string]> };
  const config = validateConfig({
    rules: [
      {
        id: "link",
        keywords: ["EZ", "رابط"],
        message: "Here is your link",
        url: "https://example.com/x",
        buttonTitle: "Open",
        publicReplies: ["Sent", "Done"],
      },
    ],
  });
  const deps: Deps = {
    env: loadEnv({ META_PAGE_ID: "PAGE1", IG_ACCOUNT_ID: "IG1", IG_USERNAME: "@MyShop", ...over.envSrc }),
    config,
    rules: compileRules(config),
    store: new MemoryStore(),
    graph: {
      privateReply: async (id: string) => {
        calls.private.push(id);
      },
      publicReply: async (p: string, id: string) => {
        calls.publicReplies.push([p, id]);
      },
    },
    log: (e) => logs.push(e),
    ...over,
  };
  return { deps, logs, calls };
}

export function igPayload(over: Record<string, unknown> = {}, entryId = "IG1") {
  return {
    object: "instagram",
    entry: [
      {
        id: entryId,
        time: 1,
        changes: [
          {
            field: "comments",
            value: {
              id: "C1",
              text: "EZ please",
              from: { id: "U1", username: "someone_private" },
              media: { id: "M1", media_product_type: "REELS" },
              ...over,
            },
          },
        ],
      },
    ],
  };
}

export function fbPayload(over: Record<string, unknown> = {}) {
  return {
    object: "page",
    entry: [
      {
        id: "PAGE1",
        time: 1,
        changes: [
          {
            field: "feed",
            value: {
              item: "comment",
              verb: "add",
              comment_id: "FC1",
              post_id: "PAGE1_P1",
              parent_id: "PAGE1_P1",
              from: { id: "FU1", name: "Some Person" },
              message: "EZ",
              ...over,
            },
          },
        ],
      },
    ],
  };
}
