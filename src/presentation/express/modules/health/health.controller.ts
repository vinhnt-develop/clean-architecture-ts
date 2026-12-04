import type { RequestHandler } from "express";

export interface ReadinessProbe {
  isReady(): Promise<boolean>;
}

export class HealthController {
  constructor(private readonly readiness: ReadinessProbe) {}

  readonly live: RequestHandler = (_request, response) => {
    response.set("Cache-Control", "no-store").json({ status: "alive" });
  };

  readonly ready: RequestHandler = async (_request, response) => {
    const ready = await this.readiness.isReady();
    response
      .set("Cache-Control", "no-store")
      .status(ready ? 200 : 503)
      .json({ status: ready ? "ready" : "unavailable" });
  };
}
