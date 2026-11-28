# How EZReply works (for developers)

## Flow

1. Meta sends a POST to `/api/webhook` with the header `X-Hub-Signature-256`.
2. The route reads the raw bytes and checks the HMAC SHA-256 with `META_APP_SECRET` (and `INSTAGRAM_APP_SECRET` if set), in constant time. Bad or missing signature returns 401.
3. `parseEvents` turns the payload into a flat list of new-comment events:
   - Instagram: object `instagram`, field `comments`
   - Facebook Page: object `page`, field `feed`, item `comment`, verb `add`
4. For each event (`src/lib/handler.ts`):
   - ignore the account's own comments (by ID, or by username if `IG_USERNAME` is set)
   - ignore replies if `ignoreReplies` is true
   - find the first matching rule (`src/lib/rules.ts`, `src/lib/normalize.ts`)
   - claim the comment ID in Redis with SET NX (so retries and duplicates are skipped)
   - count the send for this account in the current hour, and stop at `EZREPLY_HOURLY_LIMIT` (never above 750)
   - send the private reply with `POST /{PAGE_ID}/messages`, recipient `comment_id`
   - optionally post the public reply (`/{comment_id}/replies` for Instagram, `/{comment_id}/comments` for Facebook)
5. The route answers 200. It answers 500 only when a retry makes sense (temporary Meta error, or hourly cap), so Meta resends the notice later. Permanent errors (for example an expired token) are logged as `failed` and are not retried.

The access token is sent in the `Authorization` header, never in a URL.

## Files

| Path | Purpose |
| --- | --- |
| `src/app/api/webhook/route.ts` | GET handshake and POST events |
| `src/app/api/health/route.ts` | Setup check, shows only names of missing settings |
| `src/lib/signature.ts` | Signature check and constant-time compare |
| `src/lib/normalize.ts` | English and Arabic normalization, whole-word matching |
| `src/lib/rules.ts` | Config validation and rule matching |
| `src/lib/events.ts` | Webhook payload parsing |
| `src/lib/handler.ts` | The decision logic |
| `src/lib/graph.ts` | Meta Graph API calls |
| `src/lib/store.ts` | Redis store and in-memory store (for tests and dry run) |
| `ezreply.config.json` | Your rules |
| `scripts/test-send.mjs` | Sends a fake signed comment |
| `tests/` | Unit and route tests |

## Settings

See `.env.example`. Redis settings are read as `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`, or the names that the Vercel Marketplace adds (`KV_REST_API_URL`, `KV_REST_API_TOKEN`).

Without Redis, EZReply only runs in dry run or development mode, using memory. In production with real sending, it refuses to run without Redis, because it could not promise one message per comment.

## Run locally without Meta

```bash
npm install
cp .env.example .env.local     # fill in fake values and set EZREPLY_DRY_RUN=1
npm run dev
npm run test-send -- --url http://localhost:3000/api/webhook --verify
npm run test-send -- --url http://localhost:3000/api/webhook --text "EZReply" --repeat 2
```

The second command prints `Handshake: HTTP 200`. The third logs `dry_run` and then `duplicate`.

## Tests

`npm test` runs the checks for signatures, matching (English and Arabic), event parsing, deduplication, hourly limit, retries, the Graph requests, the route, and that logs hold no personal data.

## Known gaps

- Uses the Facebook Login style call (`/{PAGE_ID}/messages` with a Page token). The Instagram Login and Unified Login styles use `/{IG_ID}/messages` and different tokens and are not wired in.
- Instagram Live comments (`live_comments`) are not handled.
- No follow-up conversation after the first message.
- A very large batch of events in one webhook is handled one after another inside one request.
- Not tested against a live Meta app yet (see the project notes).
