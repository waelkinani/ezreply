import { describe, expect, it } from "vitest";
import { GraphError } from "../src/lib/graph";
import { handlePayload, pickPublicReply } from "../src/lib/handler";
import { MemoryStore } from "../src/lib/store";
import { compileRules, validateConfig } from "../src/lib/rules";
import { fbPayload, igPayload, makeTestDeps } from "./helpers";

describe("handlePayload", () => {
  it("sends one DM and one public reply for a matching Instagram comment", async () => {
    const { deps, calls } = makeTestDeps();
    const { results, retry } = await handlePayload(igPayload(), deps);
    expect(retry).toBe(false);
    expect(results[0]).toMatchObject({ outcome: "sent", ruleId: "link", publicReply: "sent" });
    expect(calls.private).toEqual(["C1"]);
    expect(calls.publicReplies).toHaveLength(1);
    expect(calls.publicReplies[0][0]).toBe("instagram");
  });

  it("works for Facebook Page comments", async () => {
    const { deps, calls } = makeTestDeps();
    const { results } = await handlePayload(fbPayload(), deps);
    expect(results[0].outcome).toBe("sent");
    expect(calls.private).toEqual(["FC1"]);
    expect(calls.publicReplies[0][0]).toBe("facebook");
  });

  it("does nothing for comments without a keyword", async () => {
    const { deps, calls } = makeTestDeps();
    const { results } = await handlePayload(igPayload({ text: "nice video" }), deps);
    expect(results[0].outcome).toBe("no_match");
    expect(calls.private).toHaveLength(0);
  });

  it("sends only once when Meta delivers the same webhook twice (dedupe)", async () => {
    const { deps, calls } = makeTestDeps();
    const first = await handlePayload(igPayload(), deps);
    const second = await handlePayload(igPayload(), deps);
    expect(first.results[0].outcome).toBe("sent");
    expect(second.results[0].outcome).toBe("duplicate");
    expect(calls.private).toEqual(["C1"]);
  });

  it("dedupes even when two copies arrive at the same moment", async () => {
    const { deps, calls } = makeTestDeps();
    await Promise.all([handlePayload(igPayload(), deps), handlePayload(igPayload(), deps)]);
    expect(calls.private).toHaveLength(1);
  });

  it("treats different comments separately", async () => {
    const { deps, calls } = makeTestDeps();
    await handlePayload(igPayload({ id: "C1" }), deps);
    await handlePayload(igPayload({ id: "C2" }), deps);
    expect(calls.private).toEqual(["C1", "C2"]);
  });

  it("ignores the account's own comments (by ID and by username)", async () => {
    const { deps, calls } = makeTestDeps();
    const a = await handlePayload(igPayload({ from: { id: "IG1", username: "x" } }), deps);
    const b = await handlePayload(igPayload({ id: "C2", from: { id: "U9", username: "MYSHOP" } }), deps);
    const c = await handlePayload(fbPayload({ from: { id: "PAGE1", name: "Page" } }), deps);
    expect([a, b, c].map((r) => r.results[0].outcome)).toEqual(["own_comment", "own_comment", "own_comment"]);
    expect(calls.private).toHaveLength(0);
  });

  it("ignores replies to comments by default", async () => {
    const { deps, calls } = makeTestDeps();
    const { results } = await handlePayload(igPayload({ parent_id: "C0" }), deps);
    expect(results[0].outcome).toBe("reply_ignored");
    expect(calls.private).toHaveLength(0);
  });

  it("can react to replies when ignoreReplies is false", async () => {
    const { deps, calls } = makeTestDeps();
    deps.config.ignoreReplies = false;
    await handlePayload(igPayload({ parent_id: "C0" }), deps);
    expect(calls.private).toHaveLength(1);
  });

  it("pauses and asks Meta to resend when the hourly limit is reached", async () => {
    const { deps, calls } = makeTestDeps({ envSrc: { EZREPLY_HOURLY_LIMIT: "2" } });
    for (const id of ["A", "B"]) await handlePayload(igPayload({ id }), deps);
    const third = await handlePayload(igPayload({ id: "C" }), deps);
    expect(third.results[0].outcome).toBe("deferred_rate_limit");
    expect(third.retry).toBe(true);
    expect(calls.private).toEqual(["A", "B"]);
    // The deferred comment was released, so a later retry can still send it.
    const t = Date.now() + 3_700_000;
    deps.now = () => t;
    const later = await handlePayload(igPayload({ id: "C" }), deps);
    expect(later.results[0].outcome).toBe("sent");
  });

  it("never allows a limit above 750 per hour", () => {
    const { deps } = makeTestDeps({ envSrc: { EZREPLY_HOURLY_LIMIT: "5000" } });
    expect(deps.env.hourlyLimit).toBe(750);
  });

  it("retries temporary Meta errors, then gives up after 3 tries", async () => {
    const { deps } = makeTestDeps();
    let n = 0;
    deps.graph = {
      privateReply: async () => {
        n++;
        throw new GraphError(400, 4);
      },
      publicReply: async () => {},
    };
    const outcomes: string[] = [];
    for (let i = 0; i < 4; i++) outcomes.push((await handlePayload(igPayload(), deps)).results[0].outcome);
    expect(outcomes).toEqual(["retry", "retry", "failed", "duplicate"]);
    expect(n).toBe(3);
  });

  it("does not retry permanent errors such as an expired token", async () => {
    const { deps } = makeTestDeps();
    deps.graph = {
      privateReply: async () => {
        throw new GraphError(400, 190);
      },
      publicReply: async () => {},
    };
    const r = await handlePayload(igPayload(), deps);
    expect(r.results[0]).toMatchObject({ outcome: "failed", code: 190 });
    expect(r.retry).toBe(false);
  });

  it("still counts the DM as sent when the public reply fails", async () => {
    const { deps } = makeTestDeps();
    deps.graph.publicReply = async () => {
      throw new GraphError(400, 10);
    };
    const r = await handlePayload(igPayload(), deps);
    expect(r.results[0]).toMatchObject({ outcome: "sent", publicReply: "failed" });
    expect(r.retry).toBe(false);
  });

  it("dry run calls nothing and does not block real sending later", async () => {
    const store = new MemoryStore();
    const dry = makeTestDeps({ envSrc: { EZREPLY_DRY_RUN: "1" }, store });
    const r1 = await handlePayload(igPayload(), dry.deps);
    const r2 = await handlePayload(igPayload(), dry.deps);
    expect(r1.results[0].outcome).toBe("dry_run");
    expect(r2.results[0].outcome).toBe("duplicate");
    expect(dry.calls.private).toHaveLength(0);
    const live = makeTestDeps({ store });
    const r3 = await handlePayload(igPayload(), live.deps);
    expect(r3.results[0].outcome).toBe("sent");
  });

  it("logs only IDs and outcomes, never names, usernames or comment text", async () => {
    const { deps, logs } = makeTestDeps();
    await handlePayload(igPayload({ text: "EZ secret words here", from: { id: "U1", username: "someone_private" } }), deps);
    await handlePayload(fbPayload({ message: "EZ more private words", from: { id: "FU1", name: "Some Person" } }), deps);
    const dump = JSON.stringify(logs);
    expect(logs.length).toBeGreaterThan(0);
    for (const bad of ["someone_private", "Some Person", "secret words", "private words", "U1", "FU1"]) {
      expect(dump).not.toContain(bad);
    }
    expect(dump).toContain("C1");
  });
});

describe("pickPublicReply", () => {
  it("is stable for one comment and rotates across comments", () => {
    const list = ["a", "b", "c"];
    expect(pickPublicReply(list, "X1")).toBe(pickPublicReply(list, "X1"));
    const seen = new Set(Array.from({ length: 50 }, (_, i) => pickPublicReply(list, `comment_${i}`)));
    expect(seen.size).toBe(3);
  });
});

describe("shipped rules through the handler", () => {
  async function deps() {
    const raw = (await import("../ezreply.config.json")).default;
    const { deps } = makeTestDeps();
    const config = validateConfig(raw);
    deps.config = config;
    deps.rules = compileRules(config);
    return deps;
  }

  it("sends EZStack and EZReply to their own rules, and ignores a bare EZ", async () => {
    const d = await deps();
    const stack = await handlePayload(igPayload({ id: "S1", text: "Please send EZStack" }), d);
    const reply = await handlePayload(igPayload({ id: "R1", text: "ezreply" }), d);
    const bare = await handlePayload(igPayload({ id: "E1", text: "EZ" }), d);
    expect(stack.results[0]).toMatchObject({ outcome: "sent", ruleId: "ezstack" });
    expect(reply.results[0]).toMatchObject({ outcome: "sent", ruleId: "ezreply" });
    expect(bare.results[0].outcome).toBe("no_match");
  });
});
