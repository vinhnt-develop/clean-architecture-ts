import type { RouteConfig } from "@asteasolutions/zod-to-openapi";
import type { RequestHandler, Response, Router } from "express";
import type { output, ZodObject } from "zod";
import { ErrorCode } from "@/shared-kernel/enums/exception.enum.js";
import { BaseException } from "@/shared-kernel/exceptions/base.exception.js";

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
    }: {
      operation: HttpOperation & { request?: never };
      handler: RequestHandler<Params>;
    },
  ): void {
    this.registerDocumented(router, operation, handler);
  }

  registerParameterizedOperation<Schema extends ZodObject>(
    router: Router,
    operation: HttpOperation & { request: { params: Schema } },
    handler: (
      params: output<Schema>,
      response: Response,
    ) => void | Promise<void>,
  ): void {
    this.registerDocumented(router, operation, async ({ params }, response) => {
      const parsed = operation.request.params.safeParse(params);
      if (!parsed.success) {
        throw new BaseException({
          code: ErrorCode.INVALID_FORMAT,
          message:
            parsed.error.issues[0]?.message ?? "Invalid route parameters",
        });
      }
      await handler(parsed.data, response);
    });
  }

  private registerDocumented<Params>(
    router: Router,
    operation: HttpOperation,
    handler: RequestHandler<Params>,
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
