import { Router } from "express";
import swaggerUi, { type JsonObject } from "swagger-ui-express";
import { RouteRegistrar } from "../routes/route-registrar.js";
import type { RouteMount } from "../routes/route-registry.js";

export class DocsRouter implements RouteMount {
  readonly path = "/api-doc";
  readonly router = Router();

  constructor(openApiDocument: JsonObject, registrar = new RouteRegistrar()) {
    const routes = registrar.at(this.path);
    routes.register(
      this.router,
      "get",
      "/openapi.json",
      (_request, response) => {
        response.json(openApiDocument);
      },
    );
    this.router.use(swaggerUi.serveFiles(openApiDocument));
    routes.register(this.router, "get", "/", swaggerUi.setup(openApiDocument));
  }
}
