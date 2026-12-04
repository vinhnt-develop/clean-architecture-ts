import type { RequestHandler, Router } from "express";

export interface RouteMount {
  readonly path: string;
  readonly router: Router;
  readonly middleware?: readonly RequestHandler[];
}

export class RouteRegistry {
  constructor(private readonly mounts: readonly RouteMount[]) {}

  register(app: Pick<Router, "use">): void {
    for (const { path, router, middleware = [] } of this.mounts) {
      app.use(path, ...middleware, router);
    }
  }
}
