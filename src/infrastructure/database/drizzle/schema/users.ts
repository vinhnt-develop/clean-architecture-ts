import { pgTable, uniqueIndex, varchar } from "drizzle-orm/pg-core";
import { auditColumns } from "./audit-columns.js";

export const users = pgTable(
  "users",
  {
    ...auditColumns(),
    email: varchar({ length: 100 }).notNull(),
    phone: varchar({ length: 20 }).notNull(),
    password: varchar({ length: 500 }).notNull(),
    fullName: varchar("full_name", { length: 255 }).notNull(),
  },
  (table) => [
    uniqueIndex("users_email_key").on(table.email),
    uniqueIndex("users_phone_key").on(table.phone),
    uniqueIndex("users_email_phone_key").on(table.email, table.phone),
  ],
);
