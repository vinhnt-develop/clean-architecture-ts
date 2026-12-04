import type { Router } from "express";
import { RouteRegistrar } from "../../routes/route-registrar.js";
import type { RouteMount } from "../../routes/route-registry.js";
import {
  UserController,
  type UserLookup,
} from "./controllers/user.controller.js";
import { createUserRouter } from "./routes/user.routes.js";

export class UserModule implements RouteMount {
  readonly path = "/users";
  readonly router: Router;

  constructor(lookup: UserLookup, registrar = new RouteRegistrar()) {
    const controller = new UserController(lookup);
    this.router = createUserRouter(controller, registrar.at(this.path));
  }
}
