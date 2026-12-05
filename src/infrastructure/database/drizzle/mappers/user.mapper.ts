import { User } from "@/domain/user/entities/index.js";
import {
  Email,
  PhoneNumber,
} from "@/domain/user/value-objects/index.js";
import { BaseException } from "@/shared-kernel/exceptions/base.exception.js";
import type { users } from "../schema/index.js";

export function toUser(row: typeof users.$inferSelect): User {
  try {
    return User.rehydrate(
      new Email(row.email),
      PhoneNumber.rehydrate(row.phone),
      row.password,
      row.fullName,
      row,
    );
  } catch (error) {
    if (error instanceof BaseException) {
      throw new Error("Stored User violates domain validation", {
        cause: error,
      });
    }
    throw error;
  }
}
