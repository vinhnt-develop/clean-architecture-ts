import { USER_FIELD_LIMITS } from "../constants/user-fields.constant.js";
import { BaseException } from "@/shared-kernel/exceptions/base.exception.js";
import { ErrorCode } from "@/shared-kernel/enums/exception.enum.js";

export class PhoneNumber {
  private constructor(private readonly value: string) {}

  static create(value: string): PhoneNumber {
    return PhoneNumber.parse(value, /^\+[1-9]\d{1,14}$/);
  }

  static rehydrate(value: string): PhoneNumber {
    return PhoneNumber.parse(value, /^\+?[1-9]\d{1,14}$/);
  }

  private static parse(value: string, format: RegExp): PhoneNumber {
    const { min, max } = USER_FIELD_LIMITS.phone;
    if (!format.test(value) || value.length < min || value.length > max) {
      throw new BaseException({
        code: ErrorCode.INVALID_FORMAT,
        message: "Số điện thoại không hợp lệ.",
      });
    }
    return new PhoneNumber(value);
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
