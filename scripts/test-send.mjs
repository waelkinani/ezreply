#!/usr/bin/env node
// EZReply test-send: sends a fake, correctly signed comment event to your webhook,
// the same way Meta would. It does NOT talk to Meta and needs no real comment.
//
// Usage:
//   node scripts/test-send.mjs --url http://localhost:3000/api/webhook --text "EZ"
//   node scripts/test-send.mjs --url https://YOUR-APP.vercel.app/api/webhook --verify
//
// Options:
//   --url <webhook url>      required
//   --text <comment text>    default "EZ"
//   --platform <instagram|facebook>   default instagram
//   --id <comment id>        default a fresh test ID
//   --repeat <n>             send the same event n times (shows that duplicates are ignored)
//   --verify                 only test the Meta handshake (GET) with your verify token
//   --allow-live             allow sending when the server is NOT in dry run mode
//
// Secrets (META_APP_SECRET, META_VERIFY_TOKEN) are read from the environment or from .env.local.
// They are never printed and never placed in the URL (except the verify token, which Meta itself
// sends in the URL during the handshake).

import { createHmac } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

function loadDotEnv(file) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || line.trim().startsWith("#")) continue;
    if (process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
loadDotEnv(".env.local");
loadDotEnv(".env");

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n, d) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d;
};

const url = opt("url");
if (!url) {
  console.error('Missing --url. Example: node scripts/test-send.mjs --url http://localhost:3000/api/webhook --text "EZ"');
  process.exit(1);
}

if (flag("verify")) {
  const token = process.env.META_VERIFY_TOKEN;
  if (!token) {
    console.error("META_VERIFY_TOKEN is not set (put it in .env.local).");
    process.exit(1);
  }
  const u = new URL(url);
  u.searchParams.set("hub.mode", "subscribe");
  u.searchParams.set("hub.verify_token", token);
  u.searchParams.set("hub.challenge", "ezreply_test_123");
  const res = await fetch(u);
  const body = await res.text();
  console.log(`Handshake: HTTP ${res.status}, challenge ${body === "ezreply_test_123" ? "echoed correctly" : "NOT echoed"}`);
  process.exit(res.status === 200 && body === "ezreply_test_123" ? 0 : 1);
}

const secret = process.env.META_APP_SECRET;
if (!secret) {
  console.error("META_APP_SECRET is not set (put it in .env.local).");
  process.exit(1);
}

// Safety: refuse to run against a server that would really call Meta, unless told to.
try {
  const healthUrl = new URL(url);
  healthUrl.pathname = "/api/health";
  healthUrl.search = "";
  const h = await (await fetch(healthUrl)).json();
  console.log(`Server check: dry run ${h.dryRun ? "ON" : "OFF"}, ${h.rules} rule(s), missing settings: ${h.missing?.length ? h.missing.join(", ") : "none"}`);
  if (!h.dryRun && !flag("allow-live")) {
    console.error("The server is not in dry run mode, so it would try to contact Meta with a fake comment ID.");
    console.error("Set EZREPLY_DRY_RUN=1 on the server for testing, or pass --allow-live if you really mean it.");
    process.exit(1);
  }
} catch {
  console.log("Could not read /api/health, continuing anyway.");
}

const platform = opt("platform", "instagram");
const text = opt("text", "EZ");
const id = opt("id", `test_${Date.now()}`);
const repeat = Math.max(1, Number.parseInt(opt("repeat", "1"), 10) || 1);

const payload =
  platform === "facebook"
    ? {
        object: "page",
        entry: [
          {
            id: process.env.META_PAGE_ID || "TEST_PAGE_ID",
            time: Math.floor(Date.now() / 1000),
            changes: [
              {
                field: "feed",
                value: { item: "comment", verb: "add", comment_id: id, post_id: "TEST_POST_ID", parent_id: "TEST_POST_ID", from: { id: "TEST_USER_ID", name: "Test User" }, message: text },
              },
            ],
          },
        ],
      }
    : {
        object: "instagram",
        entry: [
          {
            id: process.env.IG_ACCOUNT_ID || "TEST_IG_ID",
            time: Math.floor(Date.now() / 1000),
            changes: [
              {
                field: "comments",
                value: { id, text, from: { id: "TEST_USER_ID", username: "test_user" }, media: { id: "TEST_MEDIA_ID", media_product_type: "REELS" } },
              },
            ],
          },
        ],
      };

const body = JSON.stringify(payload);
const sig = "sha256=" + createHmac("sha256", secret).update(body).digest("hex");

for (let i = 1; i <= repeat; i++) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Hub-Signature-256": sig }, body });
  console.log(`Send ${i}/${repeat}: HTTP ${res.status} ${await res.text()}`);
}
console.log("Now check your server logs (npm run dev terminal, or Vercel Logs). You should see one line with outcome dry_run (first send) and duplicate (repeats).");
