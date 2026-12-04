import type { RequestHandler } from "express";
import { ErrorCode } from "../../../../shared-kernel/enums/exception.enum.js";
import { BaseException } from "../../../../shared-kernel/exceptions/base.exception.js";

export const notFound: RequestHandler = (_request, _response, next) => {
  next(
    new BaseException({
      code: ErrorCode.NOT_FOUND,
      message: "Route not found",
    }),
  );
};
