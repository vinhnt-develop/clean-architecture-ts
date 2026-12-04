import type { RouteConfig } from "@asteasolutions/zod-to-openapi";
import type { RequestHandler, Router } from "express";

type HttpMethod =
  | "get"
  | "post"
  | "put"
  | "patch"
  | "delete"
  | "head"
  | "options";

type HttpOperation = Omit<RouteConfig, "method"> & { method: HttpMethod };

export class RouteRegistrar {
  constructor(
    private readonly onRegistered?: (endpoint: string) => void,
    private readonly prefix = "",
    private readonly onOperation?: (operation: RouteConfig) => void,
  ) {}

  at(prefix: string): RouteRegistrar {
    return new RouteRegistrar(
      this.onRegistered,
      this.prefix + prefix,
      this.onOperation,
    );
  }

  registerOperation<Params>(
    router: Router,
    {
      operation,
      handler,
    }: { operation: HttpOperation; handler: RequestHandler<Params> },
  ): void {
    this.register(router, operation.method, operation.path, handler);
    this.onOperation?.({
      ...operation,
      path: (this.prefix + operation.path).replaceAll(
        /:([A-Za-z0-9_]+)/g,
        "{$1}",
      ),
    });
  }

  register<Path extends string, Params>(
    router: Router,
    method: HttpMethod,
    path: Path,
    ...handlers: RequestHandler<Params>[]
  ): void {
    router[method]<Path, Params>(path, ...handlers);
    this.onRegistered?.(`${method.toUpperCase()} ${this.prefix}${path}`);
  }
}
