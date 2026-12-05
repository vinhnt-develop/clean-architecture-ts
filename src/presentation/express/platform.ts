import compression from "compression";
import cors from "cors";
import type { Express } from "express";
import helmet from "helmet";
import type { LoggerPort } from "@/application/ports/outbound/logger/index.js";
import { ErrorMiddleware } from "./middleware/errors/error.middleware.js";
import { notFound } from "./middleware/errors/not-found.middleware.js";
import { RequestContextMiddleware } from "./middleware/request/request-context.middleware.js";

export interface HttpPlatformOptions {
  corsOrigins: string[];
  compressionEnabled: boolean;
  trustedProxies?: string[];
}

export class HttpPlatform {
  constructor(
    private readonly options: HttpPlatformOptions,
    private readonly logger: Pick<LoggerPort, "info" | "error">,
  ) {}

  configure(app: Express): void {
    app.disable("x-powered-by");
    if (this.options.trustedProxies?.length) {
      app.set("trust proxy", this.options.trustedProxies);
    }
    app.use(new RequestContextMiddleware(this.logger).handle);
    app.use(helmet());
    if (this.options.compressionEnabled) app.use(compression());
    if (this.options.corsOrigins.length) {
      app.use(cors({ origin: this.options.corsOrigins }));
    }
  }

  configureFallback(app: Express): void {
    app.use(notFound);
    app.use(new ErrorMiddleware(this.logger).handle);
  }
}
