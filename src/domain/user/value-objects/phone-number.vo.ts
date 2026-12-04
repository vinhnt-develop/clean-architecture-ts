import { USER_FIELD_LIMITS } from "../constants/user-fields.constant.js";
import { BaseException } from "../../../shared-kernel/exceptions/base.exception.js";
import { ErrorCode } from "../../../shared-kernel/enums/exception.enum.js";

export class PhoneNumber {
  constructor(private readonly value: string) {
    if (!this.isValid(value)) {
      throw new BaseException({
        code: ErrorCode.INVALID_FORMAT,
        message: "Số điện thoại không hợp lệ.",
      });
    }
  }

  private isValid(phone: string): boolean {
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    return (
      phoneRegex.test(phone) &&
      phone.length >= USER_FIELD_LIMITS.phone.min &&
      phone.length <= USER_FIELD_LIMITS.phone.max
    );
  }

  getValue(): string {
    return this.value;
  }

  equals(other: PhoneNumber): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
