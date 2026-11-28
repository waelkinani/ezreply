import { describe, expect, it } from "vitest";
import { safeEqual, signBody, verifySignature } from "../src/lib/signature";

const SECRET = "test_app_secret_placeholder";
const body = JSON.stringify({ object: "instagram", entry: [{ id: "1", text: "مرحبا \u2028 emoji" }] });

describe("verifySignature", () => {
  it("accepts a correct signature", () => {
    expect(verifySignature(body, signBody(body, SECRET), [SECRET])).toBe(true);
  });
  it("accepts a Buffer body", () => {
    expect(verifySignature(Buffer.from(body), signBody(body, SECRET), [SECRET])).toBe(true);
  });
  it("rejects a changed body", () => {
    expect(verifySignature(body + " ", signBody(body, SECRET), [SECRET])).toBe(false);
  });
  it("rejects the wrong secret", () => {
    expect(verifySignature(body, signBody(body, "other"), [SECRET])).toBe(false);
  });
  it("rejects missing, empty and malformed headers", () => {
    for (const h of [undefined, null, "", "sha256=", "sha256=zz", "sha1=" + "a".repeat(40), "abc", "sha256=" + "a".repeat(63)]) {
      expect(verifySignature(body, h as string | undefined, [SECRET])).toBe(false);
    }
  });
  it("rejects everything when no secret is set", () => {
    expect(verifySignature(body, signBody(body, SECRET), [])).toBe(false);
    expect(verifySignature(body, signBody(body, ""), [undefined, ""])).toBe(false);
  });
  it("accepts either of two secrets", () => {
    expect(verifySignature(body, signBody(body, "second"), [SECRET, "second"])).toBe(true);
  });
  it("is not fooled by uppercase hex of a valid signature", () => {
    const sig = signBody(body, SECRET);
    expect(verifySignature(body, "sha256=" + sig.slice(7).toUpperCase(), [SECRET])).toBe(true);
  });
});

describe("safeEqual", () => {
  it("compares tokens", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
    expect(safeEqual(undefined, "abc")).toBe(false);
    expect(safeEqual("abc", undefined)).toBe(false);
    expect(safeEqual("", "")).toBe(false);
  });
});
