import type { LoggerPort } from "@/application/ports/outbound/logger/logger.port.js";
import pino, { type Logger } from "pino";
import pretty from "pino-pretty";

export class PinoLoggerService implements LoggerPort {
  private readonly logger: Logger;

  constructor({ production, level }: { production: boolean; level?: string }) {
    this.logger = production
      ? pino({
          level: level ?? "info",
          transport: {
            target: "pino-roll",
            options: {
              file: "logs/app",
              frequency: "daily",
              dateFormat: "yyyy-MM-dd",
              extension: ".log",
              mkdir: true,
              limit: { count: 7 },
            },
          },
        })
      : pino(
          { level: level ?? "debug" },
          pretty({
            colorize: true,
            singleLine: false,
            translateTime: "yyyy-mm-dd HH:MM:ss",
          }),
        );
  }

  log(message: unknown, ...optionalParams: unknown[]): void {
    if (typeof message === "string") {
      this.logger.info({ optionalParams }, message);
      return;
    }
    this.logger.info({ message, optionalParams });
  }

  warn(message: string): void {
    this.logger.warn(message);
  }

  debug(message: string): void {
    this.logger.debug(message);
  }

  info(message: string) {
    this.logger.info(message);
  }
  error(message: string, trace?: string) {
    this.logger.error({ trace }, message);
  }
}
