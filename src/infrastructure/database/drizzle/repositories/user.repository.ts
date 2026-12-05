import { and, eq, isNull } from "drizzle-orm";
import { DatabaseError } from "pg";
import type { User } from "@/domain/user/entities/index.js";
import type { IUserRepository } from "@/domain/user/repositories/index.js";
import { ErrorCode } from "@/shared-kernel/enums/exception.enum.js";
import { BaseException } from "@/shared-kernel/exceptions/base.exception.js";
import type { Database } from "../database.js";
import { toUser } from "../mappers/user.mapper.js";
import { users } from "../schema/index.js";

export class UserRepositoryDrizzle implements IUserRepository {
  constructor(
    private readonly db: Pick<Database, "select" | "insert" | "update">,
  ) {}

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

  async insert(user: User): Promise<void> {
    try {
      await this.db.insert(users).values(userValues(user));
    } catch (error) {
      rethrowUserWriteError(error);
    }
  }

  async update(user: User): Promise<void> {
    const {
      id,
      createdAt: _createdAt,
      createdBy: _createdBy,
      ...changes
    } = userValues(user);
    try {
      const [updated] = await this.db
        .update(users)
        .set(changes)
        .where(and(eq(users.id, id), isNull(users.deletedAt)))
        .returning({ id: users.id });
      if (!updated) {
        throw new BaseException({
          code: ErrorCode.USER_NOT_FOUND,
          message: "User not found",
        });
      }
    } catch (error) {
      rethrowUserWriteError(error);
    }
  }
}

function userValues(user: User) {
  return {
    ...user.getAuditInfo(),
    email: user.email,
    phone: user.phone,
    password: user.passwordHash,
    fullName: user.fullName,
  };
}

function rethrowUserWriteError(error: unknown): never {
  const cause = error instanceof Error ? error.cause : undefined;
  if (cause instanceof DatabaseError && cause.code === "23505") {
    const messages: Record<string, string> = {
      users_pkey: "User ID đã tồn tại",
      users_email_key: "Email đã tồn tại",
      users_phone_key: "Số điện thoại đã tồn tại",
      users_email_phone_key: "Email và số điện thoại đã tồn tại",
    };
    const message = cause.constraint ? messages[cause.constraint] : undefined;
    if (message) {
      throw new BaseException({
        code: ErrorCode.BUSINESS_RULE_VIOLATION,
        message,
      });
    }
  }
  throw error;
}
