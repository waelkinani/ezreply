import { Redis } from "@upstash/redis";

/**
 * Small storage interface. Only IDs and counters are stored, never names or comment text.
 */
export interface Store {
  /** Returns true if this call claimed the comment (first time seen). */
  claim(commentId: string, ttlSec: number): Promise<boolean>;
  release(commentId: string): Promise<void>;
  /** Count a failed attempt for a comment. Returns the new count. */
  bumpAttempts(commentId: string, ttlSec: number): Promise<number>;
  /** Count one send for this account in the current hour. Returns the new count. */
  bumpHour(accountId: string, hourBucket: number): Promise<number>;
}

const P = "ezreply:";

export class MemoryStore implements Store {
  private kv = new Map<string, { v: number; exp: number }>();
  constructor(private now: () => number = () => Date.now()) {}

  private get(key: string) {
    const e = this.kv.get(key);
    if (!e) return undefined;
    if (e.exp <= this.now()) {
      this.kv.delete(key);
      return undefined;
    }
    return e;
  }

  async claim(commentId: string, ttlSec: number) {
    const key = `${P}c:${commentId}`;
    if (this.get(key)) return false;
    this.kv.set(key, { v: 1, exp: this.now() + ttlSec * 1000 });
    return true;
  }
  async release(commentId: string) {
    this.kv.delete(`${P}c:${commentId}`);
  }
  async bumpAttempts(commentId: string, ttlSec: number) {
    const key = `${P}a:${commentId}`;
    const e = this.get(key);
    const v = (e?.v ?? 0) + 1;
    this.kv.set(key, { v, exp: e?.exp ?? this.now() + ttlSec * 1000 });
    return v;
  }
  async bumpHour(accountId: string, hourBucket: number) {
    const key = `${P}h:${accountId}:${hourBucket}`;
    const e = this.get(key);
    const v = (e?.v ?? 0) + 1;
    this.kv.set(key, { v, exp: e?.exp ?? this.now() + 3700 * 1000 });
    return v;
  }
}

export class RedisStore implements Store {
  constructor(private redis: Redis) {}

  async claim(commentId: string, ttlSec: number) {
    const res = await this.redis.set(`${P}c:${commentId}`, "1", { nx: true, ex: ttlSec });
    return res === "OK";
  }
  async release(commentId: string) {
    await this.redis.del(`${P}c:${commentId}`);
  }
  async bumpAttempts(commentId: string, ttlSec: number) {
    const key = `${P}a:${commentId}`;
    const n = await this.redis.incr(key);
    if (n === 1) await this.redis.expire(key, ttlSec);
    return n;
  }
  async bumpHour(accountId: string, hourBucket: number) {
    const key = `${P}h:${accountId}:${hourBucket}`;
    const n = await this.redis.incr(key);
    if (n === 1) await this.redis.expire(key, 3700);
    return n;
  }
}

export function redisFromEnv(env: Record<string, string | undefined>): Redis | null {
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}
