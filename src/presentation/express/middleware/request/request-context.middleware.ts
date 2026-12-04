import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";
import type { LoggerPort } from "../../../../application/ports/outbound/logger/index.js";

export class RequestContextMiddleware {
  constructor(private readonly logger: Pick<LoggerPort, "info">) {}

  readonly handle: RequestHandler = (request, response, next) => {
    const requestId = randomUUID();
    const start = performance.now();
    response.setHeader("X-Request-Id", requestId);
    response.once("finish", () => {
      this.logger.info(
        `HTTP ${request.method} ${response.statusCode} ${Math.round(performance.now() - start)}ms requestId=${requestId}`,
      );
    });
    next();
  };
}
