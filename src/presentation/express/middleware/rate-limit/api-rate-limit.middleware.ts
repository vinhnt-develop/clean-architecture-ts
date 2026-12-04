import type { RequestHandler } from "express";
import { rateLimit, type Store } from "express-rate-limit";
import { RestResponse } from "../../responses/rest.response.js";

interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  store?: Store;
}

export function createApiRateLimiter(
  options: RateLimitOptions,
): RequestHandler {
  return rateLimit({
    windowMs: options.windowMs,
    limit: options.maxRequests,
    store: options.store,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: RestResponse.error("Too many requests", "RATE_LIMIT_EXCEEDED"),
  });
}
