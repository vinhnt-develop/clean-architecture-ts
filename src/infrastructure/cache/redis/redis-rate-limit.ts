import type { Redis } from "ioredis";
import { RedisStore } from "rate-limit-redis";

export class RedisRateLimitBackend extends RedisStore {
  private initialized?: Promise<void>;

  constructor(
    private readonly client: Redis,
    prefix: string,
  ) {
    super({
      prefix,
      sendCommand: async (command, ...args) => {
        const reply = await client.call(command, ...args);
        if (
          typeof reply === "string" ||
          typeof reply === "number" ||
          typeof reply === "boolean" ||
          Array.isArray(reply)
        ) {
          return reply;
        }
        throw new TypeError("Unexpected Redis rate-limit reply");
      },
    });
  }

  override init(options: Parameters<RedisStore["init"]>[0]): Promise<void> {
    this.initialized = super.init(options);
    return this.initialized;
  }

  async check(): Promise<void> {
    await this.initialized;
    await this.client.ping();
  }

  close(): void {
    this.client.disconnect();
  }
}
