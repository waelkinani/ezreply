import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { DEFAULT_CONTACT, DEFAULT_OPERATOR, legalInfo } from "../src/lib/legal";

describe("legal info", () => {
  it("falls back to the defaults", () => {
    const i = legalInfo({});
    expect(i.contact).toBe(DEFAULT_CONTACT);
    expect(i.operator).toBe(DEFAULT_OPERATOR);
  });
  it("uses settings when given and ignores blanks", () => {
    expect(legalInfo({ EZREPLY_CONTACT_EMAIL: " me@example.com ", EZREPLY_OPERATOR_NAME: "Me" })).toMatchObject({
      contact: "me@example.com",
      operator: "Me",
    });
    expect(legalInfo({ EZREPLY_CONTACT_EMAIL: "  " }).contact).toBe(DEFAULT_CONTACT);
  });
  it("legal pages have no emojis, dashes or arrows", () => {
    for (const f of ["privacy", "terms", "data-deletion"]) {
      const text = readFileSync(`src/app/${f}/page.tsx`, "utf8");
      expect(text).not.toMatch(/[\u2013\u2014\u2192\u2190\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u);
    }
  });
});
