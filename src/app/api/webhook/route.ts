import { NextResponse } from "next/server";
import { loadEnv } from "@/lib/env";
import { handlePayload } from "@/lib/handler";
import { log } from "@/lib/log";
import { makeDeps } from "@/lib/runtime";
import { safeEqual, verifySignature } from "@/lib/signature";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const MAX_BODY_BYTES = 1_000_000;

/** Meta calls this once when you save the webhook in the app dashboard. */
export async function GET(req: Request) {
  const env = loadEnv();
  const q = new URL(req.url).searchParams;
  if (q.get("hub.mode") === "subscribe" && safeEqual(q.get("hub.verify_token"), env.verifyToken)) {
    return new Response(q.get("hub.challenge") ?? "", { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  log({ event: "verify", outcome: "rejected" });
  return new Response("Forbidden", { status: 403 });
}

/** Meta sends comment events here. */
export async function POST(req: Request) {
  const env = loadEnv();
  const raw = Buffer.from(await req.arrayBuffer());
  if (raw.length > MAX_BODY_BYTES) return new Response("Payload too large", { status: 413 });

  // Check the signature on the exact bytes Meta sent, before reading anything.
  if (!verifySignature(raw, req.headers.get("x-hub-signature-256"), env.appSecrets)) {
    log({ event: "webhook", outcome: "bad_signature" });
    return new Response("Invalid signature", { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw.toString("utf8"));
  } catch {
    return new Response("Bad request", { status: 400 });
  }

  try {
    const { results, retry } = await handlePayload(payload, makeDeps());
    // 500 makes Meta try again later (rate limit pause or temporary Meta error).
    return NextResponse.json({ ok: !retry, handled: results.length }, { status: retry ? 500 : 200 });
  } catch {
    log({ event: "webhook", outcome: "server_error" });
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
