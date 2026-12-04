import { Router } from "express";
import { getPublicStatus } from "../controllers/public.controller.js";
import type { RouteRegistrar } from "./route-registrar.js";
import type { RouteRegistry } from "./route-registry.js";
import { publicStatusOperation } from "../docs/public.operation.js";

export function createV1Router(
  routes: RouteRegistry,
  registrar: RouteRegistrar,
): Router {
  const router = Router();
  registrar.registerOperation(router, {
    operation: publicStatusOperation,
    handler: getPublicStatus,
  });
  routes.register(router);
  return router;
}
