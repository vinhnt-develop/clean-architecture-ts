import { once } from "node:events";
import type { Server } from "node:http";
import type { LoggerPort } from "../../../application/ports/outbound/logger/logger.port.js";
import type { RuntimeResources } from "./runtime-resources.js";

export class ServerReadiness {
  private acceptingTraffic = false;

  constructor(private readonly resources: { check(): Promise<unknown> }) {}

  setAcceptingTraffic(accepting: boolean): void {
    this.acceptingTraffic = accepting;
  }

  async isReady(): Promise<boolean> {
    if (!this.acceptingTraffic) return false;
    try {
      await this.resources.check();
      return this.acceptingTraffic;
    } catch {
      return false;
    }
  }
}

interface ServerOptions {
  host: string;
  port: number;
  shutdownTimeoutMs: number;
  endpoints?: readonly string[];
}

export class HttpServer {
  private starting?: Promise<void>;
  private closing?: Promise<void>;

  constructor(
    private readonly server: Server,
    private readonly resources: Pick<RuntimeResources, "check" | "close">,
    private readonly readiness: ServerReadiness,
    private readonly logger: Pick<LoggerPort, "info" | "error">,
    private readonly options: ServerOptions,
  ) {}

  start(): Promise<void> {
    if (this.closing)
      return Promise.reject(new Error("HTTP server is stopping or stopped"));
    this.starting ??= this.listen();
    return this.starting;
  }

  private async listen(): Promise<void> {
    process.on("SIGINT", this.onStopSignal);
    process.on("SIGTERM", this.onStopSignal);
    try {
      const resources = await this.resources.check();
      if (this.closing) return;
      for (const name of resources) this.logger.info(`${name} ready`);
      for (const endpoint of this.options.endpoints ?? []) {
        this.logger.info(`Express endpoint registered: ${endpoint}`);
      }
      await once(
        this.server.listen(this.options.port, this.options.host),
        "listening",
      );
    } catch (error) {
      this.removeSignalHandlers();
      try {
        await this.resources.close();
      } catch (cleanupError) {
        this.logger.error(
          "Failed to close resources after startup failure",
          cleanupError instanceof Error ? cleanupError.stack : undefined,
        );
      }
      throw error;
    }

    if (this.closing) return;
    this.readiness.setAcceptingTraffic(true);
    const address = this.server.address();
    const port =
      address && typeof address === "object" ? address.port : this.options.port;
    this.logger.info(`Express listening on ${this.options.host}:${port}`);
  }

  stop(): Promise<void> {
    this.closing ??= this.drain();
    return this.closing;
  }

  private async drain(): Promise<void> {
    this.readiness.setAcceptingTraffic(false);
    try {
      await this.starting;
    } catch {
      // Lỗi khởi động đã đi qua nhánh đóng tài nguyên trong listen().
      return;
    }
    try {
      if (!this.server.listening) return;
      const deadline = setTimeout(
        () => this.server.closeAllConnections(),
        this.options.shutdownTimeoutMs,
      );
      deadline.unref();
      try {
        await new Promise<void>((resolve, reject) => {
          this.server.close((error) => (error ? reject(error) : resolve()));
        });
      } finally {
        clearTimeout(deadline);
      }
    } finally {
      try {
        await this.resources.close();
      } finally {
        this.removeSignalHandlers();
      }
    }
  }

  private removeSignalHandlers(): void {
    process.off("SIGINT", this.onStopSignal);
    process.off("SIGTERM", this.onStopSignal);
  }

  private readonly onStopSignal = () => {
    void this.stop().catch((error: unknown) => {
      this.logger.error(
        "Server shutdown failed",
        error instanceof Error ? error.stack : undefined,
      );
      process.exitCode = 1;
    });
  };
}
