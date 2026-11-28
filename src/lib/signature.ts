import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Check Meta's X-Hub-Signature-256 header against the raw request body.
 * Header format: "sha256=<hex>". Returns false for anything missing or malformed.
 * More than one secret may be given (for example the Instagram app secret).
 */
export function verifySignature(
  rawBody: Buffer | string,
  header: string | null | undefined,
  secrets: Array<string | undefined>,
): boolean {
  if (!header || !header.startsWith("sha256=")) return false;
  const given = header.slice("sha256=".length).trim();
  if (!/^[0-9a-fA-F]{64}$/.test(given)) return false;
  const givenBuf = Buffer.from(given, "hex");

  for (const secret of secrets) {
    if (!secret) continue;
    const expected = createHmac("sha256", secret).update(rawBody).digest();
    if (expected.length === givenBuf.length && timingSafeEqual(expected, givenBuf)) {
      return true;
    }
  }
  return false;
}

export function signBody(rawBody: Buffer | string, secret: string): string {
  return "sha256=" + createHmac("sha256", secret).update(rawBody).digest("hex");
}

/** Constant-time string compare for the verify token. */
export function safeEqual(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}
