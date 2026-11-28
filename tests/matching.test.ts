import { describe, expect, it } from "vitest";
import { compileKeyword, normalize, textMatchesAny, tokenize } from "../src/lib/normalize";
import { compileRules, findRule, validateConfig } from "../src/lib/rules";

const m = (text: string, ...kws: string[]) => textMatchesAny(text, kws.map((k) => compileKeyword(k)!));

describe("English matching", () => {
  it("matches whole words, ignoring case and punctuation", () => {
    expect(m("EZ", "ez")).toBe(true);
    expect(m("ez!!", "EZ")).toBe(true);
    expect(m("Please send me the link, EZ.", "ez")).toBe(true);
    expect(m("EZ \u{1F525}\u{1F525}", "ez")).toBe(true);
    expect(m("@mybrand ez", "ez")).toBe(true);
  });
  it("does not match inside other words", () => {
    expect(m("easy", "ez")).toBe(false);
    expect(m("breezy", "ez")).toBe(false);
    expect(m("linkedin", "link")).toBe(false);
    expect(m("ezekiel", "ez")).toBe(false);
  });
  it("matches multi-word phrases in order", () => {
    expect(m("Can I get the guide please", "get the guide")).toBe(true);
    expect(m("guide get the", "get the guide")).toBe(false);
  });
  it("never matches empty text", () => {
    expect(m("", "ez")).toBe(false);
    expect(m("   ", "ez")).toBe(false);
  });
});

describe("Arabic matching", () => {
  it("matches with and without the Arabic article", () => {
    expect(m("ارسل الرابط", "رابط")).toBe(true);
    expect(m("ارسل رابط", "الرابط")).toBe(true);
    expect(m("اللينك لو سمحت", "لينك")).toBe(true);
  });
  it("ignores diacritics and tatweel", () => {
    expect(m("رَابِط", "رابط")).toBe(true);
    expect(m("رابـــط", "رابط")).toBe(true);
  });
  it("treats alef, hamza, ya and ta marbuta variants as the same", () => {
    expect(m("أريد الدليل", "اريد")).toBe(true);
    expect(m("إريد", "أريد")).toBe(true);
    expect(m("مدرسه", "مدرسة")).toBe(true);
    expect(m("على", "علي")).toBe(true);
    expect(m("مؤسسة", "موسسه")).toBe(true);
  });
  it("handles Iraqi letters and digits", () => {
    expect(m("كلمة", "گلمة")).toBe(true);
    expect(m("٢٠٢٦", "2026")).toBe(true);
  });
  it("matches Arabic inside a mixed English and Arabic comment", () => {
    expect(m("هلا EZ اريد الرابط", "ez")).toBe(true);
    expect(m("hello الرابط", "رابط")).toBe(true);
  });
  it("does not match inside longer Arabic words", () => {
    expect(m("مرابطة", "رابط")).toBe(false);
  });
});

describe("normalize and tokenize", () => {
  it("normalizes to a stable form", () => {
    expect(normalize("  ÉZ  ")).toBe("  ez  ");
    expect(tokenize("Hello, World!")).toEqual(["hello", "world"]);
  });
});

describe("findRule", () => {
  const config = validateConfig({
    rules: [
      { id: "ig-only", keywords: ["ez"], platforms: ["instagram"], message: "a" },
      { id: "one-post", keywords: ["ez"], mediaIds: ["M9"], message: "b" },
      { id: "any", keywords: ["ez", "رابط"], message: "c" },
    ],
  });
  const rules = compileRules(config);
  it("respects platform and media filters, first match wins", () => {
    expect(findRule(rules, "instagram", "M1", "EZ")?.id).toBe("ig-only");
    expect(findRule(rules, "facebook", "M1", "EZ")?.id).toBe("any");
    expect(findRule(rules, "facebook", "M9", "EZ")?.id).toBe("one-post");
    expect(findRule(rules, "facebook", "M1", "hello")).toBeNull();
    expect(findRule(rules, "facebook", "M1", "الرابط")?.id).toBe("any");
  });
});

describe("validateConfig", () => {
  const ok = { id: "a", keywords: ["x"], message: "m" };
  it("accepts a minimal rule and defaults ignoreReplies to true", () => {
    expect(validateConfig({ rules: [ok] }).ignoreReplies).toBe(true);
    expect(validateConfig({ ignoreReplies: false, rules: [ok] }).ignoreReplies).toBe(false);
  });
  it("rejects bad config with clear messages", () => {
    expect(() => validateConfig(null)).toThrow(/object/);
    expect(() => validateConfig({ rules: [] })).toThrow(/rules/);
    expect(() => validateConfig({ rules: [{ ...ok, keywords: [] }] })).toThrow(/keyword/);
    expect(() => validateConfig({ rules: [{ ...ok, keywords: ["!!!"] }] })).toThrow(/empty keyword/);
    expect(() => validateConfig({ rules: [{ ...ok, message: "" }] })).toThrow(/message/);
    expect(() => validateConfig({ rules: [{ ...ok, url: "javascript:alert(1)" }] })).toThrow(/url/);
    expect(() => validateConfig({ rules: [{ ...ok, url: "not a url" }] })).toThrow(/url/);
    expect(() => validateConfig({ rules: [ok, ok] })).toThrow(/duplicate/);
    expect(() => validateConfig({ rules: [{ ...ok, platforms: ["tiktok"] }] })).toThrow(/platforms/);
    expect(() => validateConfig({ rules: [{ ...ok, linkStyle: "big" }] })).toThrow(/linkStyle/);
  });
  it("trims long button titles to 20 characters", () => {
    const c = validateConfig({ rules: [{ ...ok, url: "https://a.co", buttonTitle: "x".repeat(40) }] });
    expect(c.rules[0].buttonTitle).toHaveLength(20);
  });
  it("accepts the shipped example config", async () => {
    const shipped = (await import("../ezreply.config.json")).default;
    expect(() => validateConfig(shipped)).not.toThrow();
  });
});

describe("shipped EZStack and EZReply rules", () => {
  async function shipped() {
    const raw = (await import("../ezreply.config.json")).default;
    const config = validateConfig(raw);
    return { config, rules: compileRules(config) };
  }

  it("has two rules with the official repo links and button titles", async () => {
    const { config } = await shipped();
    expect(config.rules.map((r) => r.id)).toEqual(["ezstack", "ezreply"]);
    const stack = config.rules[0];
    const reply = config.rules[1];
    expect(stack.url).toBe("https://github.com/waelkinani/ezstack");
    expect(stack.buttonTitle).toBe("Get EZStack");
    expect(reply.url).toBe("https://github.com/waelkinani/ezreply");
    expect(reply.buttonTitle).toBe("Get EZReply");
  });

  it("matches EZStack and ezstack only to the ezstack rule", async () => {
    const { rules } = await shipped();
    for (const text of ["EZStack", "ezstack", "EzStack", "Please send EZStack!", "I want ezstack please"]) {
      expect(findRule(rules, "instagram", "M1", text)?.id).toBe("ezstack");
    }
  });

  it("matches EZReply and ezreply only to the ezreply rule", async () => {
    const { rules } = await shipped();
    for (const text of ["EZReply", "ezreply", "EzReply", "Please send EZReply!", "I want ezreply please"]) {
      expect(findRule(rules, "facebook", "M1", text)?.id).toBe("ezreply");
    }
  });

  it("does not let one keyword trigger the other rule", async () => {
    const { rules } = await shipped();
    expect(findRule(rules, "instagram", "M1", "EZStack")?.id).not.toBe("ezreply");
    expect(findRule(rules, "instagram", "M1", "EZReply")?.id).not.toBe("ezstack");
  });

  it("does not match a bare EZ, or EZ inside a longer word", async () => {
    const { rules } = await shipped();
    for (const text of ["EZ", "ez", "Ez", "EZ!", "easy", "breezy", "Send EZ please"]) {
      expect(findRule(rules, "instagram", "M1", text)).toBeNull();
    }
  });
});
