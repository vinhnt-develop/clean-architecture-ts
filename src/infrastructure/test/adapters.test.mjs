import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import dotenv from "dotenv";
import { RedisCacheService } from "../../../dist/infrastructure/cache/redis/redis.service.js";
import { readEnvironment } from "../../../dist/infrastructure/config/joi/env.config.js";
import { readDatabaseOptions } from "../../../dist/infrastructure/database/drizzle/connection-options.js";

test("blank environment example uses optional runtime defaults", () => {
  const example = dotenv.parse(
    readFileSync(new URL("../../../.env.example", import.meta.url)),
  );
  assert.ok(Object.keys(example).length > 0);
  assert.ok(Object.values(example).every((value) => value === ""));
  const config = readEnvironment(example);
  assert.equal(config.APP_RATE_LIMIT_STORE, "memory");
  assert.equal(config.APP_PORT, 3000);
  assert.equal(config.REDIS_PORT, 6379);
  assert.equal(config.NODE_ENV, "development");
});

test("environment accepts blank optional hosts and rejects invalid runtime values", () => {
  const config = readEnvironment({
    APP_HOST: "",
    REDIS_HOST: "",
    APP_PORT: "3001",
  });
  assert.equal(config.APP_HOST, "localhost");
  assert.equal(config.REDIS_HOST, "localhost");
  assert.equal(config.APP_PORT, 3001);
  assert.equal(config.APP_HTTP_HEADERS_TIMEOUT_MS, 10_000);
  assert.equal(config.APP_HTTP_REQUEST_TIMEOUT_MS, 30_000);
  assert.throws(() => readEnvironment({ LOG_LEVEL: "invalid" }), /LOG_LEVEL/);
  assert.throws(() => readDatabaseOptions({ DB_HOST: " " }), /DB_HOST/);
  assert.throws(
    () => readEnvironment({ APP_HTTP_REQUEST_TIMEOUT_MS: "5000" }),
    /APP_HTTP_HEADERS_TIMEOUT_MS/,
  );
  assert.throws(
    () => readEnvironment({ APP_SHUTDOWN_TIMEOUT_MS: "0" }),
    /APP_SHUTDOWN_TIMEOUT_MS/,
  );
});

test("Redis adapter round-trips JSON, specifies the TTL and rejects invalid inputs", async () => {
  const entries = new Map();
  const cache = new RedisCacheService({
    async get(key) {
      return entries.get(key) ?? null;
    },
    async set(key, value, expiry, seconds) {
      assert.equal(expiry, "EX");
      assert.equal(seconds, 30);
      entries.set(key, value);
    },
    async del(key) {
      entries.delete(key);
    },
  });
  assert.equal(await cache.get("user"), null);
  await cache.set("user", false, 30);
  assert.equal(await cache.get("user"), false);
  await assert.rejects(cache.set("user", true, 0), RangeError);
  await assert.rejects(cache.set("user", undefined, 30), TypeError);
  await cache.del("user");
  assert.equal(await cache.get("user"), null);
});
