import { describe, expect, it } from "vitest";
import { GraphClient, GraphError, buildMessage } from "../src/lib/graph";
import { validateConfig } from "../src/lib/rules";

const rule = validateConfig({
  rules: [{ id: "r", keywords: ["ez"], message: "Hello there", url: "https://example.com/a", buttonTitle: "Open" }],
}).rules[0];

function client(responses: Array<{ status: number; body?: unknown } | "throw">) {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  let i = 0;
  const fetchImpl = async (url: string, init?: RequestInit) => {
    calls.push({ url, init: init! });
    const r = responses[Math.min(i++, responses.length - 1)];
    if (r === "throw") throw new Error("network");
    return new Response(JSON.stringify(r.body ?? {}), { status: r.status });
  };
  return { calls, g: new GraphClient({ token: "TOKEN_PLACEHOLDER", pageId: "PAGE1", version: "v25.0", fetchImpl }) };
}

describe("GraphClient", () => {
  it("sends a private reply to the comment with the token in a header, not the URL", async () => {
    const { g, calls } = client([{ status: 200 }]);
    await g.privateReply("C1", rule);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("https://graph.facebook.com/v25.0/PAGE1/messages");
    expect(calls[0].url).not.toContain("TOKEN_PLACEHOLDER");
    expect(calls[0].url).not.toContain("access_token");
    expect((calls[0].init.headers as Record<string, string>).Authorization).toBe("Bearer TOKEN_PLACEHOLDER");
    const body = JSON.parse(calls[0].init.body as string);
    expect(body.recipient).toEqual({ comment_id: "C1" });
    expect(body.message.attachment.payload.buttons[0]).toEqual({ type: "web_url", url: "https://example.com/a", title: "Open" });
  });

  it("falls back to a plain text DM once if the button card is rejected as invalid", async () => {
    const { g, calls } = client([{ status: 400, body: { error: { code: 100 } } }, { status: 200 }]);
    await g.privateReply("C1", rule);
    expect(calls).toHaveLength(2);
    expect(JSON.parse(calls[1].init.body as string).message.text).toContain("https://example.com/a");
  });

  it("does not fall back for other errors", async () => {
    const { g, calls } = client([{ status: 400, body: { error: { code: 190 } } }]);
    await expect(g.privateReply("C1", rule)).rejects.toMatchObject({ code: 190 });
    expect(calls).toHaveLength(1);
  });

  it("uses the right edge for public replies", async () => {
    const { g, calls } = client([{ status: 200 }]);
    await g.publicReply("instagram", "C1", "Sent");
    await g.publicReply("facebook", "FC1", "Sent");
    expect(calls[0].url).toBe("https://graph.facebook.com/v25.0/C1/replies");
    expect(calls[1].url).toBe("https://graph.facebook.com/v25.0/FC1/comments");
  });

  it("turns network failures into temporary errors", async () => {
    const { g } = client(["throw"]);
    const err = await g.privateReply("C1", rule).catch((e) => e);
    expect(err).toBeInstanceOf(GraphError);
    expect(err.transient).toBe(true);
  });

  it("keeps Meta's message text out of error messages", async () => {
    const { g } = client([{ status: 400, body: { error: { code: 100, message: "contains private text" } } }, { status: 400, body: { error: { code: 10, message: "contains private text" } } }]);
    const err = await g.privateReply("C1", rule).catch((e) => e);
    expect(String(err.message)).not.toContain("private text");
  });
});

describe("GraphError.transient", () => {
  it("classifies codes", () => {
    expect(new GraphError(500).transient).toBe(true);
    expect(new GraphError(429).transient).toBe(true);
    expect(new GraphError(400, 4).transient).toBe(true);
    expect(new GraphError(400, 613).transient).toBe(true);
    expect(new GraphError(400, 80002).transient).toBe(true);
    expect(new GraphError(400, 190).transient).toBe(false);
    expect(new GraphError(400, 100).transient).toBe(false);
  });
});

describe("buildMessage", () => {
  it("builds plain text without a link", () => {
    const r = validateConfig({ rules: [{ id: "r", keywords: ["x"], message: "Hi" }] }).rules[0];
    expect(buildMessage(r)).toEqual({ text: "Hi" });
  });
  it("builds text with the link when linkStyle is text", () => {
    expect(buildMessage(rule, "text")).toEqual({ text: "Hello there\nhttps://example.com/a" });
  });
});
