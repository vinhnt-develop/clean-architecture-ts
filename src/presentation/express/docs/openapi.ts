import {
  OpenAPIRegistry,
  OpenApiGeneratorV31,
  type RouteConfig,
} from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { API_PREFIX, API_V1_SEGMENT } from "../routes/api-paths.js";

const basePath = API_PREFIX + API_V1_SEGMENT;

export class ApiDocumentation {
  private readonly registry = new OpenAPIRegistry();
  private readonly operations = new Set<string>();

  register(operation: RouteConfig): void {
    if (!operation.path.startsWith(basePath + "/")) {
      throw new Error(
        "OpenAPI operation is outside the API v1 mount: " + operation.path,
      );
    }
    const key = `${operation.method.toUpperCase()} ${operation.path}`;
    if (this.operations.has(key))
      throw new Error(`Duplicate OpenAPI operation: ${key}`);
    const pathParameters = [...operation.path.matchAll(/{([^{}]+)}/g)]
      .map((match) => match[1])
      .sort();
    const params = operation.request?.params;
    const schema = params ? z.toJSONSchema(params, { io: "input" }) : undefined;
    const declaredParameters = Object.keys(schema?.properties ?? {}).sort();
    if (
      declaredParameters.length !== pathParameters.length ||
      declaredParameters.some(
        (name, index) =>
          name !== pathParameters[index] || !schema?.required?.includes(name),
      )
    ) {
      throw new Error(
        `OpenAPI path parameters must match the required DTO fields: ${key}`,
      );
    }
    this.operations.add(key);
    this.registry.registerPath({
      ...operation,
      path: operation.path.slice(basePath.length),
    });
  }

  build() {
    return new OpenApiGeneratorV31(this.registry.definitions).generateDocument({
      openapi: "3.1.0",
      info: { title: "Clean Architecture User API", version: "1.0.0" },
      servers: [{ url: basePath }],
    });
  }
}
