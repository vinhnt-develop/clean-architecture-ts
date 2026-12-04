import Joi from "joi";

interface Environment {
  NODE_ENV: "development" | "production" | "test";
  APP_PORT: number;
  APP_HOST: string;
  APP_API_DOCUMENT: boolean;
  APP_CORS_ORIGINS: string;
  APP_COMPRESSION_ENABLED: boolean;
  APP_TRUSTED_PROXIES: string;
  APP_HTTP_HEADERS_TIMEOUT_MS: number;
  APP_HTTP_REQUEST_TIMEOUT_MS: number;
  APP_HTTP_KEEP_ALIVE_TIMEOUT_MS: number;
  APP_SHUTDOWN_TIMEOUT_MS: number;
  APP_RATE_LIMIT_MAX: number;
  APP_RATE_LIMIT_WINDOW_MS: number;
  APP_RATE_LIMIT_STORE: "memory" | "redis";
  REDIS_HOST: string;
  REDIS_PORT: number;
  REDIS_USERNAME: string;
  REDIS_PASSWORD: string;
  REDIS_RATE_LIMIT_PREFIX: string;
  LOG_LEVEL?: string;
}

const schema = Joi.object<Environment>({
  NODE_ENV: Joi.string()
    .empty("")
    .valid("development", "production", "test")
    .default("development"),

  APP_PORT: Joi.number().empty("").port().default(3000),
  APP_HOST: Joi.string().trim().empty("").default("localhost"),
  APP_API_DOCUMENT: Joi.boolean().empty("").default(false),
  APP_CORS_ORIGINS: Joi.string().allow("").default(""),
  APP_COMPRESSION_ENABLED: Joi.boolean().empty("").default(true),
  APP_TRUSTED_PROXIES: Joi.string()
    .allow("")
    .custom((value: string, helpers) => {
      const ip = Joi.string().ip({ cidr: "optional" });
      return value.split(",").every((entry) => !ip.validate(entry.trim()).error)
        ? value
        : helpers.error("any.invalid");
    })
    .default(""),
  APP_RATE_LIMIT_MAX: Joi.number().empty("").integer().min(0).default(120),
  APP_HTTP_HEADERS_TIMEOUT_MS: Joi.number()
    .empty("")
    .integer()
    .min(1)
    .max(2_147_483_647)
    .default(10_000),
  APP_HTTP_REQUEST_TIMEOUT_MS: Joi.number()
    .empty("")
    .integer()
    .min(1)
    .max(2_147_483_647)
    .default(30_000),
  APP_HTTP_KEEP_ALIVE_TIMEOUT_MS: Joi.number()
    .empty("")
    .integer()
    .min(1)
    .max(2_147_483_647)
    .default(5_000),
  APP_SHUTDOWN_TIMEOUT_MS: Joi.number()
    .empty("")
    .integer()
    .min(1)
    .max(2_147_483_647)
    .default(10_000),
  APP_RATE_LIMIT_WINDOW_MS: Joi.number()
    .empty("")
    .integer()
    .min(1)
    .max(2_147_483_647)
    .default(60_000),
  APP_RATE_LIMIT_STORE: Joi.string()
    .empty("")
    .valid("memory", "redis")
    .default("memory"),

  REDIS_HOST: Joi.string().trim().empty("").default("localhost"),
  REDIS_PORT: Joi.number().empty("").port().min(1).default(6379),
  REDIS_USERNAME: Joi.string().allow("").default(""),
  REDIS_PASSWORD: Joi.string().allow("").default(""),
  REDIS_RATE_LIMIT_PREFIX: Joi.string()
    .empty("")
    .trim()
    .min(1)
    .default("clean-architecture-ts:rate:"),
  LOG_LEVEL: Joi.string()
    .valid("fatal", "error", "warn", "info", "debug", "trace", "silent")
    .empty(""),
}).unknown();

export function readEnvironment(env: NodeJS.ProcessEnv): Environment {
  const { error, value } = schema.validate(env);
  if (error) throw new Error("Config validation error: " + error.message);
  if (value.APP_HTTP_HEADERS_TIMEOUT_MS > value.APP_HTTP_REQUEST_TIMEOUT_MS) {
    throw new Error(
      "APP_HTTP_HEADERS_TIMEOUT_MS must not exceed APP_HTTP_REQUEST_TIMEOUT_MS",
    );
  }
  return value;
}
