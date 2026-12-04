import { Router } from "express";
import type { RouteRegistrar } from "../../../routes/route-registrar.js";
import type { UserController } from "../controllers/user.controller.js";
import { getUserByIdOperation } from "../docs/get-user-by-id.operation.js";

export function createUserRouter(
  controller: UserController,
  registrar: RouteRegistrar,
): Router {
  const router = Router();
  registrar.registerOperation(router, {
    operation: getUserByIdOperation,
    handler: controller.getById,
  });
  return router;
}
