import type { CachePort } from "../../../application/ports/outbound/cache/index.js";
import type { Redis } from "ioredis";

export class RedisCacheService implements CachePort {
  constructor(private readonly client: Pick<Redis, "get" | "set" | "del">) {}

  async get<T>(key: string): Promise<T | null> {
    const value = await this.client.get(key);
    return value === null ? null : JSON.parse(value);
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    const seconds = ttl ?? 3600;
    if (!Number.isSafeInteger(seconds) || seconds <= 0) {
      throw new RangeError("Cache TTL must be a positive integer in seconds");
    }
    const payload = JSON.stringify(value);
    if (payload === undefined) {
      throw new TypeError("Cache value must be JSON-serializable");
    }
    await this.client.set(key, payload, "EX", seconds);
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }
}
