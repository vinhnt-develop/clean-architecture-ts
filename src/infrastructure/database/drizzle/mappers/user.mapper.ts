import { User } from "../../../../domain/user/entities/index.js";
import {
  Email,
  PhoneNumber,
} from "../../../../domain/user/value-objects/index.js";
import type { users } from "../schema/index.js";

export function toUser(row: typeof users.$inferSelect): User {
  return User.rehydrate(
    new Email(row.email),
    new PhoneNumber(row.phone),
    row.password,
    row.fullName,
    row,
  );
}
