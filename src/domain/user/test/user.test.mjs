import assert from "node:assert/strict";
import test from "node:test";
import { User } from "../../../../dist/domain/user/entities/user.js";
import {
  Email,
  PhoneNumber,
} from "../../../../dist/domain/user/value-objects/index.js";

test("user value objects enforce field limits without HTTP concerns", () => {
  const err = (error) =>
    error.code === "INVALID_FORMAT" && !("httpStatus" in error);
  assert.throws(() => new Email("a".repeat(95) + "@example.com"), err);
  assert.throws(() => PhoneNumber.create("+123"), err);
  assert.throws(() => PhoneNumber.create("84775922008"), err);
  assert.throws(() => PhoneNumber.create("0775922008"), err);
  assert.equal(PhoneNumber.rehydrate("84775922008").getValue(), "84775922008");
  const email = new Email("user@example.com");
  const phone = PhoneNumber.create("+84775922008");
  const user = User.create(
    "user",
    email,
    phone,
    "test-hash",
    "  Example User  ",
  );
  assert.equal(user.fullName, "Example User");
  assert.equal(user.passwordHash, "test-hash");
  user.changePasswordHash("updated-hash");
  assert.equal(user.passwordHash, "updated-hash");
  assert.equal(JSON.stringify(user).includes("updated-hash"), false);
  assert.throws(() => user.updateProfile("  "), err);
  assert.equal(user.fullName, "Example User");
});

test("user owns its audit timestamps on creation and rehydration", () => {
  const email = new Email("user@example.com");
  const phone = PhoneNumber.create("+84775922008");
  const createdAt = new Date("2026-01-01T00:00:00Z");
  const user = User.create("user", email, phone, "test-hash", "Example User", createdAt);
  const createdTime = createdAt.getTime();

  createdAt.setTime(0);
  user.createdAt.setTime(0);
  user.updatedAt.setTime(0);
  assert.equal(user.createdAt.getTime(), createdTime);
  assert.equal(user.updatedAt.getTime(), createdTime);

  const audit = {
    ...user.getAuditInfo(),
    updatedAt: new Date("2026-01-02T00:00:00Z"),
    deletedAt: new Date("2026-01-03T00:00:00Z"),
  };
  const expected = structuredClone(audit);
  const restored = User.rehydrate(email, phone, "test-hash", "Example User", audit);

  for (const dates of [audit, restored.getAuditInfo()]) {
    dates.createdAt.setTime(0);
    dates.updatedAt.setTime(0);
    dates.deletedAt.setTime(0);
  }
  restored.deletedAt.setTime(0);
  assert.deepEqual(restored.getAuditInfo(), expected);
});
