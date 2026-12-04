import { Router } from "express";
import type { RouteRegistrar } from "@/presentation/express/routes/route-registrar.js";
import type { UserController } from "../controllers/user.controller.js";
import { getUserByIdOperation } from "../docs/get-user-by-id.operation.js";

export function createUserRouter(
  controller: UserController,
  registrar: RouteRegistrar,
): Router {
  const router = Router();
  registrar.registerParameterizedOperation(
    router,
    getUserByIdOperation,
    controller.getById,
  );
  return router;
}
