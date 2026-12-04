import { Router } from "express";
import { API_V1_SEGMENT } from "./api-paths.js";
import { RouteRegistrar } from "./route-registrar.js";
import type { RouteRegistry } from "./route-registry.js";
import { createV1Router } from "./v1.routes.js";

export function createApiRouter(
  routes: RouteRegistry,
  registrar = new RouteRegistrar(),
): Router {
  const router = Router();
  const v1 = createV1Router(routes, registrar.at(API_V1_SEGMENT));
  router.use(API_V1_SEGMENT, v1);
  router.use(v1); // Compatibility for clients using the unversioned API.
  return router;
}
