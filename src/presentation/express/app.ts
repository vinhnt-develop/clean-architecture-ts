import express from "express";
import type { HttpPlatform } from "./platform.js";
import type { RouteRegistry } from "./routes/route-registry.js";

export interface ExpressApplicationDependencies {
  readonly platform: Pick<HttpPlatform, "configure" | "configureFallback">;
  readonly routes: Pick<RouteRegistry, "register">;
}

export class ExpressApplication {
  readonly app = express();

  constructor({ platform, routes }: ExpressApplicationDependencies) {
    platform.configure(this.app);
    routes.register(this.app);
    platform.configureFallback(this.app);
  }
}
