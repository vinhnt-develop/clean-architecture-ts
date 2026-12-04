import type { Response } from "express";
import type { GetUserByIdUseCase } from "@/application/user/use-cases/get-user-by-id.usecase.js";
import { ErrorCode } from "@/shared-kernel/enums/exception.enum.js";
import { BaseException } from "@/shared-kernel/exceptions/base.exception.js";
import { RestResponse } from "@/presentation/express/responses/rest.response.js";
import {
  getUserByIdResult,
  type GetUserByIdParams,
} from "../dtos/user.http.dto.js";

export type UserLookup = Pick<GetUserByIdUseCase, "execute">;

export class UserController {
  constructor(private readonly lookup: UserLookup) {}

  readonly getById = async (
    { id }: GetUserByIdParams,
    response: Response,
  ): Promise<void> => {
    const user = await this.lookup.execute(id);
    if (!user) {
      throw new BaseException({
        code: ErrorCode.USER_NOT_FOUND,
        message: "User not found",
      });
    }
    response.json(getUserByIdResult.parse(RestResponse.success(user)));
  };
}
