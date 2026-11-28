import rawConfig from "../../ezreply.config.json";
import { loadEnv, type Env } from "./env";
import { GraphClient } from "./graph";
import type { Deps } from "./handler";
import { compileRules, validateConfig } from "./rules";
import { MemoryStore, RedisStore, redisFromEnv, type Store } from "./store";
import type { Config } from "./types";

let memory: MemoryStore | null = null;

export function loadConfig(env: Env): Config {
  if (env.rulesJson) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(env.rulesJson);
    } catch {
      throw new Error("EZREPLY_RULES_JSON is not valid JSON");
    }
    return validateConfig(parsed);
  }
  return validateConfig(rawConfig);
}

export function makeStore(): Store {
  const redis = redisFromEnv(process.env);
  if (redis) return new RedisStore(redis);
  if (process.env.NODE_ENV === "production" && !loadEnv().dryRun) {
    // Without a database we cannot promise one DM per comment, so refuse to send.
    throw new Error("Redis is not configured. Connect Upstash in Vercel and redeploy.");
  }
  memory ??= new MemoryStore();
  return memory;
}

export function makeDeps(): Deps {
  const env = loadEnv();
  const config = loadConfig(env);
  return {
    env,
    config,
    rules: compileRules(config),
    store: makeStore(),
    graph: new GraphClient({
      token: env.pageToken ?? "",
      pageId: env.pageId ?? "",
      version: env.graphVersion,
    }),
  };
}
