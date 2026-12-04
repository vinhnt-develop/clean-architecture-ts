import { Router } from "express";
import { RouteRegistrar } from "../../routes/route-registrar.js";
import type { RouteMount } from "../../routes/route-registry.js";
import { HealthController, type ReadinessProbe } from "./health.controller.js";

export class HealthModule implements RouteMount {
  readonly path = "/health";
  readonly router = Router();

  constructor(readiness: ReadinessProbe, registrar = new RouteRegistrar()) {
    const controller = new HealthController(readiness);
    const routes = registrar.at(this.path);
    routes.register(this.router, "get", "/live", controller.live);
    routes.register(this.router, "get", "/ready", controller.ready);
  }
}
