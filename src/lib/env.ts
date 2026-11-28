export interface Env {
  appSecrets: string[];
  verifyToken?: string;
  pageToken?: string;
  pageId?: string;
  igAccountId?: string;
  igUsername?: string;
  dryRun: boolean;
  graphVersion: string;
  hourlyLimit: number;
  rulesJson?: string;
  hasRedis: boolean;
  isProduction: boolean;
}

type Source = Record<string, string | undefined>;

function clean(v: string | undefined): string | undefined {
  const t = v?.trim();
  return t ? t : undefined;
}

export function loadEnv(src: Source = process.env): Env {
  const limit = Number.parseInt(src.EZREPLY_HOURLY_LIMIT ?? "", 10);
  return {
    appSecrets: [clean(src.META_APP_SECRET), clean(src.INSTAGRAM_APP_SECRET)].filter((s): s is string => !!s),
    verifyToken: clean(src.META_VERIFY_TOKEN),
    pageToken: clean(src.META_PAGE_ACCESS_TOKEN),
    pageId: clean(src.META_PAGE_ID),
    igAccountId: clean(src.IG_ACCOUNT_ID),
    igUsername: clean(src.IG_USERNAME)?.replace(/^@/, "").toLowerCase(),
    dryRun: ["1", "true", "yes"].includes((src.EZREPLY_DRY_RUN ?? "").trim().toLowerCase()),
    graphVersion: clean(src.GRAPH_API_VERSION) ?? "v25.0",
    // Meta allows 750 private replies per hour per account. Keep a safety margin, never above 750.
    hourlyLimit: Number.isFinite(limit) && limit > 0 ? Math.min(limit, 750) : 700,
    rulesJson: clean(src.EZREPLY_RULES_JSON),
    hasRedis: !!((src.UPSTASH_REDIS_REST_URL || src.KV_REST_API_URL) && (src.UPSTASH_REDIS_REST_TOKEN || src.KV_REST_API_TOKEN)),
    isProduction: src.NODE_ENV === "production",
  };
}

/** Names of settings that must be filled in before real sending works. */
export function missingSettings(env: Env): string[] {
  const missing: string[] = [];
  if (env.appSecrets.length === 0) missing.push("META_APP_SECRET");
  if (!env.verifyToken) missing.push("META_VERIFY_TOKEN");
  if (!env.dryRun) {
    if (!env.pageToken) missing.push("META_PAGE_ACCESS_TOKEN");
    if (!env.pageId) missing.push("META_PAGE_ID");
  }
  if (!env.hasRedis && env.isProduction && !env.dryRun) missing.push("UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN (or connect Upstash in Vercel)");
  return missing;
}
