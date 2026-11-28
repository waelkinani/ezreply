import { compileKeyword, textMatchesAny } from "./normalize";
import type { Config, Platform, Rule } from "./types";

export interface CompiledRule extends Rule {
  compiled: string[];
}

const MAX_BUTTON_TITLE = 20;

function fail(msg: string): never {
  throw new Error(`Invalid EZReply config: ${msg}`);
}

function strArray(v: unknown, field: string, ruleId: string): string[] {
  if (!Array.isArray(v) || v.some((x) => typeof x !== "string")) {
    fail(`rule "${ruleId}": ${field} must be a list of text values`);
  }
  return (v as string[]).map((x) => x.trim()).filter(Boolean);
}

export function validateConfig(raw: unknown): Config {
  if (!raw || typeof raw !== "object") fail("config must be an object");
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.rules) || obj.rules.length === 0) fail('"rules" must be a non-empty list');

  const seen = new Set<string>();
  const rules: Rule[] = (obj.rules as unknown[]).map((r, i) => {
    if (!r || typeof r !== "object") fail(`rule #${i + 1} must be an object`);
    const o = r as Record<string, unknown>;
    const id = typeof o.id === "string" && o.id.trim() ? o.id.trim() : fail(`rule #${i + 1} needs an "id"`);
    if (seen.has(id)) fail(`duplicate rule id "${id}"`);
    seen.add(id);

    const keywords = strArray(o.keywords, "keywords", id);
    if (keywords.length === 0) fail(`rule "${id}" needs at least one keyword`);
    if (keywords.some((k) => compileKeyword(k) === null)) fail(`rule "${id}" has an empty keyword`);

    const message = typeof o.message === "string" && o.message.trim() ? o.message.trim() : fail(`rule "${id}" needs a "message"`);

    let url: string | undefined;
    if (o.url !== undefined && o.url !== "") {
      if (typeof o.url !== "string") fail(`rule "${id}": url must be text`);
      try {
        const u = new URL(o.url as string);
        if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("bad protocol");
      } catch {
        fail(`rule "${id}": url must start with https://`);
      }
      url = o.url as string;
    }

    const platforms = o.platforms === undefined ? undefined : (strArray(o.platforms, "platforms", id) as Platform[]);
    if (platforms && platforms.some((p) => p !== "instagram" && p !== "facebook")) {
      fail(`rule "${id}": platforms can only be "instagram" or "facebook"`);
    }
    const linkStyle = o.linkStyle;
    if (linkStyle !== undefined && linkStyle !== "button" && linkStyle !== "text") {
      fail(`rule "${id}": linkStyle must be "button" or "text"`);
    }

    return {
      id,
      keywords,
      platforms,
      mediaIds: o.mediaIds === undefined ? undefined : strArray(o.mediaIds, "mediaIds", id),
      message,
      url,
      buttonTitle:
        typeof o.buttonTitle === "string" && o.buttonTitle.trim()
          ? o.buttonTitle.trim().slice(0, MAX_BUTTON_TITLE)
          : undefined,
      linkStyle: linkStyle as Rule["linkStyle"],
      publicReplies: o.publicReplies === undefined ? undefined : strArray(o.publicReplies, "publicReplies", id),
    };
  });

  return { ignoreReplies: obj.ignoreReplies === false ? false : true, rules };
}

export function compileRules(config: Config): CompiledRule[] {
  return config.rules.map((r) => ({
    ...r,
    compiled: r.keywords.map((k) => compileKeyword(k)).filter((k): k is string => k !== null),
  }));
}

/** First matching rule wins, in file order. */
export function findRule(
  rules: CompiledRule[],
  platform: Platform,
  mediaId: string,
  text: string,
): CompiledRule | null {
  for (const rule of rules) {
    if (rule.platforms && !rule.platforms.includes(platform)) continue;
    if (rule.mediaIds && rule.mediaIds.length > 0 && !rule.mediaIds.includes(mediaId)) continue;
    if (textMatchesAny(text, rule.compiled)) return rule;
  }
  return null;
}
