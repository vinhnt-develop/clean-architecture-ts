import type { ErrorRequestHandler } from "express";
import type { LoggerPort } from "../../../../application/ports/outbound/logger/index.js";
import { ErrorCode } from "../../../../shared-kernel/enums/exception.enum.js";
import { BaseException } from "../../../../shared-kernel/exceptions/base.exception.js";
import { RestResponse } from "../../responses/rest.response.js";
import { HTTP_ERROR_STATUS } from "../../error-status.js";

export class ErrorMiddleware {
  constructor(private readonly logger: Pick<LoggerPort, "error">) {}

  readonly handle: ErrorRequestHandler = (
    error: unknown,
    _request,
    response,
    next,
  ) => {
    if (response.headersSent) {
      next(error);
      return;
    }
    if (
      error instanceof URIError &&
      "status" in error &&
      error.status === 400
    ) {
      response
        .status(400)
        .json(
          RestResponse.error("Invalid URL encoding", ErrorCode.INVALID_FORMAT),
        );
      return;
    }
    const knownError = error instanceof BaseException ? error : undefined;
    const status = knownError
      ? (HTTP_ERROR_STATUS[knownError.code] ?? 500)
      : 500;
    if (knownError && status < 500) {
      response
        .status(status)
        .json(
          RestResponse.error(
            knownError.message,
            knownError.code,
            knownError.details,
          ),
        );
      return;
    }

    const requestId = response.getHeader("X-Request-Id");
    this.logger.error(
      requestId
        ? `Express request failed requestId=${requestId}`
        : "Express request failed",
      error instanceof Error ? error.stack : undefined,
    );
    const payload =
      knownError && status !== 500
        ? RestResponse.error("Upstream service error", knownError.code)
        : RestResponse.error("Internal server error", ErrorCode.INTERNAL_ERROR);
    response.status(status).json(payload);
  };
}
