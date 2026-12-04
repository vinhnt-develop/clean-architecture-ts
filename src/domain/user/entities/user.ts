import { USER_FIELD_LIMITS } from "../constants/user-fields.constant.js";
import { ErrorCode } from "@/shared-kernel/enums/exception.enum.js";
import { BaseException } from "@/shared-kernel/exceptions/base.exception.js";
import { BaseEntity } from "@/shared-kernel/core/entity.core.js";
import { Email, PhoneNumber } from "../value-objects/index.js";

export class User extends BaseEntity {
  private _email: Email;
  private _phone: PhoneNumber;
  private _password: string;
  private _fullName: string;

  private constructor(
    id: string,
    email: Email,
    phone: PhoneNumber,
    password: string,
    fullName: string,
    createdAt?: Date,
    createdBy?: string | null,
  ) {
    super(id, createdAt, createdBy);
    this._email = email;
    this._phone = phone;
    this._password = password;
    this._fullName = fullName;
  }

  static create(
    id: string,
    email: Email,
    phone: PhoneNumber,
    passwordHash: string,
    fullName: string,
    createdAt?: Date,
    createdBy?: string | null,
  ): User {
    return new User(
      id,
      email,
      phone,
      passwordHash,
      User.validateFullName(fullName),
      createdAt,
      createdBy,
    );
  }

  static rehydrate(
    email: Email,
    phone: PhoneNumber,
    password: string,
    fullName: string,
    audit: Omit<ReturnType<BaseEntity["getAuditInfo"]>, "updatedAt"> & {
      updatedAt: Date | null;
    },
  ): User {
    const user = new User(
      audit.id,
      email,
      phone,
      password,
      User.validateFullName(fullName),
      audit.createdAt,
      audit.createdBy,
    );
    user._updatedAt = new Date(audit.updatedAt ?? audit.createdAt);
    user._updatedBy = audit.updatedBy;
    user._deletedAt = audit.deletedAt ? new Date(audit.deletedAt) : null;
    user._deletedBy = audit.deletedBy;
    return user;
  }

  private static validateFullName(fullName: string): string {
    const name = fullName.trim();
    const { min, max } = USER_FIELD_LIMITS.fullName;
    if (name.length < min || name.length > max) {
      throw new BaseException({
        code: ErrorCode.INVALID_FORMAT,
        message: "Họ tên không hợp lệ.",
      });
    }
    return name;
  }

  // Getters
  get email(): string {
    return this._email.getValue();
  }

  get phone(): string {
    return this._phone.getValue();
  }

  get fullName(): string {
    return this._fullName;
  }

  get password(): string {
    return this._password;
  }

  // Business methods
  changeEmail(newEmail: Email, updatedBy?: string): void {
    this._email = newEmail;
    this.markAsUpdated(updatedBy);
  }

  changePhone(newPhone: PhoneNumber, updatedBy?: string): void {
    this._phone = newPhone;
    this.markAsUpdated(updatedBy);
  }

  updateProfile(fullName: string, updatedBy?: string): void {
    this._fullName = User.validateFullName(fullName);
    this.markAsUpdated(updatedBy);
  }

  changePassword(newPassword: string, updatedBy?: string): void {
    this._password = newPassword;
    this.markAsUpdated(updatedBy);
  }

  // Domain-specific methods
  getEmailObject(): Email {
    return this._email;
  }

  getPhoneObject(): PhoneNumber {
    return this._phone;
  }
}
