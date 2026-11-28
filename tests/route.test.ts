import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "../src/app/api/webhook/route";
import { signBody } from "../src/lib/signature";
import { igPayload } from "./helpers";

const SECRET = "placeholder_app_secret";

function post(body: string, sig?: string) {
  return new Request("http://localhost/api/webhook", {
    method: "POST",
    headers: sig ? { "x-hub-signature-256": sig, "content-type": "application/json" } : {},
    body,
  });
}

beforeEach(() => {
  vi.stubEnv("META_APP_SECRET", SECRET);
  vi.stubEnv("META_VERIFY_TOKEN", "placeholder_verify_token");
  vi.stubEnv("EZREPLY_DRY_RUN", "1");
  vi.stubEnv("META_PAGE_ID", "PAGE1");
});
afterEach(() => vi.unstubAllEnvs());

describe("GET /api/webhook (Meta handshake)", () => {
  const url = (q: string) => new Request(`http://localhost/api/webhook?${q}`);
  it("echoes the challenge for the right token", async () => {
    const res = await GET(url("hub.mode=subscribe&hub.verify_token=placeholder_verify_token&hub.challenge=12345"));
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("12345");
  });
  it("rejects a wrong token, wrong mode, or missing token", async () => {
    expect((await GET(url("hub.mode=subscribe&hub.verify_token=nope&hub.challenge=1"))).status).toBe(403);
    expect((await GET(url("hub.mode=other&hub.verify_token=placeholder_verify_token&hub.challenge=1"))).status).toBe(403);
    expect((await GET(url("hub.mode=subscribe&hub.challenge=1"))).status).toBe(403);
  });
  it("rejects everything if no verify token is configured", async () => {
    vi.stubEnv("META_VERIFY_TOKEN", "");
    expect((await GET(url("hub.mode=subscribe&hub.verify_token=&hub.challenge=1"))).status).toBe(403);
  });
});

describe("POST /api/webhook", () => {
  it("rejects a missing or wrong signature with 401", async () => {
    const body = JSON.stringify(igPayload());
    expect((await POST(post(body))).status).toBe(401);
    expect((await POST(post(body, signBody(body, "wrong")))).status).toBe(401);
    expect((await POST(post(body + " ", signBody(body, SECRET)))).status).toBe(401);
  });
  it("accepts a correctly signed event (dry run) and dedupes the repeat", async () => {
    const body = JSON.stringify(igPayload({ id: "ROUTE_C1" }));
    const res = await POST(post(body, signBody(body, SECRET)));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, handled: 1 });
    const again = await POST(post(body, signBody(body, SECRET)));
    expect(again.status).toBe(200);
  });
  it("returns 400 for a signed body that is not JSON", async () => {
    const body = "not json";
    expect((await POST(post(body, signBody(body, SECRET)))).status).toBe(400);
  });
});
