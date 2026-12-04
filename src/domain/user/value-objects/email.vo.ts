import { USER_FIELD_LIMITS } from "../constants/user-fields.constant.js";
import { BaseException } from "../../../shared-kernel/exceptions/base.exception.js";
import { ErrorCode } from "../../../shared-kernel/enums/exception.enum.js";

export class Email {
  constructor(private readonly value: string) {
    if (!this.isValid(value)) {
      throw new BaseException({
        code: ErrorCode.INVALID_FORMAT,
        message: "Email không hợp lệ.",
      });
    }
  }

  private isValid(email: string): boolean {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return (
      emailRegex.test(email) && email.length <= USER_FIELD_LIMITS.email.max
    );
  }

  getValue(): string {
    return this.value;
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
