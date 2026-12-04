import type { ErrorCode } from "../enums/exception.enum.js";

interface BaseExceptionParams {
  code: ErrorCode;
  message?: string;
  details?: Record<string, unknown>;
}

export class BaseException extends Error {
  readonly code: ErrorCode;
  readonly details?: Record<string, unknown>;

  constructor({ code, message, details }: BaseExceptionParams) {
    super(message || "Unexpected error");
    this.code = code;
    this.details = details;
  }
}
