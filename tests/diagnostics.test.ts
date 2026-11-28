import { describe, expect, it } from "vitest";
import { cleanSecret, loadEnv } from "../src/lib/env";
import { GraphClient, GraphError, describeFetchError } from "../src/lib/graph";
import { handlePayload } from "../src/lib/handler";
import { validateConfig } from "../src/lib/rules";
import { igPayload, makeTestDeps } from "./helpers";

const rule = validateConfig({ rules: [{ id: "r", keywords: ["ez"], message: "Hi", url: "https://example.com" }] }).rules[0];

describe("secret cleaning", () => {
  it("removes spaces, newlines, quotes, Bearer prefix and hidden characters", () => {
    expect(cleanSecret("abc123\n").value).toBe("abc123");
    expect(cleanSecret('"abc123"').value).toBe("abc123");
    expect(cleanSecret("Bearer abc123").value).toBe("abc123");
    expect(cleanSecret("abc\u200B123\u00A0").value).toBe("abc123");
    expect(cleanSecret("abc123").changed).toBe(false);
    expect(cleanSecret("   ").value).toBeUndefined();
  });
  it("cleans the page token and warns by name only", () => {
    const env = loadEnv({ META_PAGE_ACCESS_TOKEN: " tok\u200Ben\n" });
    expect(env.pageToken).toBe("token");
    expect(env.warnings).toEqual(["META_PAGE_ACCESS_TOKEN had stray characters that were ignored"]);
    expect(JSON.stringify(env.warnings)).not.toContain("token");
  });
});

describe("unusable secret warning", () => {
  it("warns by name when a value is set but has no usable characters", () => {
    const env = loadEnv({ META_PAGE_ACCESS_TOKEN: "\u2022\u2022\u2022\u2022\u2022" });
    expect(env.pageToken).toBeUndefined();
    expect(env.warnings[0]).toContain("META_PAGE_ACCESS_TOKEN is set but holds no usable characters");
    expect(loadEnv({}).warnings).toEqual([]);
  });
});

describe("fetch failure diagnostics", () => {
  it("keeps only a safe name and system code, never the message", () => {
    const err = Object.assign(new TypeError("secret TOKEN123 leaked"), { cause: { code: "ECONNRESET", message: "x" } });
    const d = describeFetchError(err);
    expect(d).toEqual({ errName: "TypeError", cause: "ECONNRESET" });
    expect(JSON.stringify(d)).not.toContain("TOKEN123");
    expect(describeFetchError({ name: "bad name!", cause: { code: "a b" } })).toEqual({});
  });
  it("puts the labels on the GraphError when fetch throws", async () => {
    const fetchImpl = async () => {
      throw Object.assign(new TypeError("bad header value"), { cause: { code: "UND_ERR_SOCKET" } });
    };
    const g = new GraphClient({ token: "T", pageId: "P", version: "v25.0", fetchImpl });
    const e = await g.privateReply("C1", rule).catch((x) => x);
    expect(e).toBeInstanceOf(GraphError);
    expect(e).toMatchObject({ status: 0, errName: "TypeError", cause: "UND_ERR_SOCKET" });
    expect(e.message).not.toContain("bad header");
    expect(e.transient).toBe(true);
  });
  it("passes a timeout signal to every request", async () => {
    let signal: AbortSignal | null | undefined;
    const fetchImpl = async (_u: string, init?: RequestInit) => {
      signal = init?.signal;
      return new Response("{}", { status: 200 });
    };
    const g = new GraphClient({ token: "T", pageId: "P", version: "v25.0", fetchImpl });
    await g.privateReply("C1", rule);
    expect(signal).toBeInstanceOf(AbortSignal);
  });
  it("logs status, code and labels for a failed send", async () => {
    const { deps, logs } = makeTestDeps();
    deps.graph = {
      privateReply: async () => {
        throw new GraphError(0, undefined, undefined, "TimeoutError", "ETIMEDOUT");
      },
      publicReply: async () => {},
    };
    const r = await handlePayload(igPayload(), deps);
    expect(r.results[0]).toMatchObject({ outcome: "retry", httpStatus: 0, errName: "TimeoutError", cause: "ETIMEDOUT" });
    const line = logs.find((l) => l.outcome === "retry");
    expect(line).toMatchObject({ httpStatus: 0, errName: "TimeoutError", cause: "ETIMEDOUT" });
  });
});
