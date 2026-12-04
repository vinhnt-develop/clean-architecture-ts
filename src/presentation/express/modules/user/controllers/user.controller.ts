import type { RequestHandler } from "express";
import type { GetUserByIdUseCase } from "../../../../../application/user/use-cases/get-user-by-id.usecase.js";
import { ErrorCode } from "../../../../../shared-kernel/enums/exception.enum.js";
import { BaseException } from "../../../../../shared-kernel/exceptions/base.exception.js";
import { RestResponse } from "../../../responses/rest.response.js";
import { getUserByIdParams, getUserByIdResult } from "../dtos/user.http.dto.js";

export type UserLookup = Pick<GetUserByIdUseCase, "execute">;

export class UserController {
  constructor(private readonly lookup: UserLookup) {}

  readonly getById: RequestHandler = async ({ params }, response) => {
    const parsed = getUserByIdParams.safeParse(params);
    if (!parsed.success) {
      throw new BaseException({
        code: ErrorCode.INVALID_FORMAT,
        message: "User ID must be a UUID",
      });
    }
    const user = await this.lookup.execute(parsed.data.id);
    if (!user) {
      throw new BaseException({
        code: ErrorCode.USER_NOT_FOUND,
        message: "User not found",
      });
    }
    response.json(getUserByIdResult.parse(RestResponse.success(user)));
  };
}
