import { and, eq, isNull } from "drizzle-orm";
import { DatabaseError } from "pg";
import type { User } from "../../../../domain/user/entities/index.js";
import type { IUserRepository } from "../../../../domain/user/repositories/index.js";
import { ErrorCode } from "../../../../shared-kernel/enums/exception.enum.js";
import { BaseException } from "../../../../shared-kernel/exceptions/base.exception.js";
import type { Database } from "../database.js";
import { toUser } from "../mappers/user.mapper.js";
import { users } from "../schema/index.js";

export class UserRepositoryDrizzle implements IUserRepository {
  constructor(private readonly db: Pick<Database, "select" | "insert">) {}

  async findByEmail(email: string): Promise<User | null> {
    const [row] = await this.db
      .select()
      .from(users)
      .where(and(eq(users.email, email), isNull(users.deletedAt)))
      .limit(1);
    return row ? toUser(row) : null;
  }

  async findById(id: string): Promise<User | null> {
    const [row] = await this.db
      .select()
      .from(users)
      .where(and(eq(users.id, id), isNull(users.deletedAt)))
      .limit(1);
    return row ? toUser(row) : null;
  }

  async save(user: User): Promise<User> {
    const { id, createdAt, createdBy, ...audit } = user.getAuditInfo();
    const values = {
      ...audit,
      email: user.email,
      phone: user.phone,
      password: user.password,
      fullName: user.fullName,
    };
    try {
      await this.db
        .insert(users)
        .values({ id, createdAt, createdBy, ...values })
        .onConflictDoUpdate({ target: users.id, set: values });
      return user;
    } catch (error) {
      const cause = error instanceof Error ? error.cause : undefined;
      if (cause instanceof DatabaseError && cause.code === "23505") {
        throw new BaseException({
          code: ErrorCode.BUSINESS_RULE_VIOLATION,
          message:
            cause.constraint === "users_phone_key"
              ? "Số điện thoại đã tồn tại"
              : "Email đã tồn tại",
        });
      }
      throw error;
    }
  }
}
