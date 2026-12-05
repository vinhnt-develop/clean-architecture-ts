import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { GetUserByIdUseCase } from "../../../../../dist/application/user/use-cases/get-user-by-id.usecase.js";
import { User } from "../../../../../dist/domain/user/entities/index.js";
import {
  Email,
  PhoneNumber,
} from "../../../../../dist/domain/user/value-objects/index.js";
import { UserRepositoryDrizzle } from "../../../../../dist/infrastructure/database/drizzle/repositories/user.repository.js";
import { users as userTable } from "../../../../../dist/infrastructure/database/drizzle/schema/index.js";
import { ExpressApplication } from "../../../../../dist/presentation/express/app.js";
import { UserModule } from "../../../../../dist/presentation/express/modules/user/user.module.js";
import { HttpPlatform } from "../../../../../dist/presentation/express/platform.js";
import { createApiRouter } from "../../../../../dist/presentation/express/routes/api.routes.js";
import { RouteRegistry } from "../../../../../dist/presentation/express/routes/route-registry.js";

async function verifyRepositories() {
  const connectionString = process.env.TEST_DATABASE_URL;
  assert.ok(
    connectionString,
    "Set TEST_DATABASE_URL for a PostgreSQL test database with the baseline migration applied",
  );
  const pool = new Pool({ connectionString });
  const db = drizzle({ client: pool });
  const id = randomUUID();
  const suffix = String(BigInt(`0x${id.slice(0, 8)}`)).padStart(10, "0");
  const email = new Email(`drizzle-${id}@example.com`);
  const phone = PhoneNumber.create(`+84${suffix}`);
  const createdAt = new Date("2025-01-01T00:00:00.000Z");
  const creator = randomUUID();
  const editor = randomUUID();
  const rolledBack = new Error("rollback test data");

  try {
    await assert.rejects(
      db.transaction(async (tx) => {
        const users = new UserRepositoryDrizzle(tx);
        const userModule = new UserModule(new GetUserByIdUseCase(users));
        const { app } = new ExpressApplication({
          platform: new HttpPlatform(
            { corsOrigins: [], compressionEnabled: false },
            { error() {}, info() {} },
          ),
          routes: new RouteRegistry([
            {
              path: "/api",
              router: createApiRouter(new RouteRegistry([userModule])),
            },
          ]),
        });
        const server = createServer(app);
        const user = User.create(
          id,
          email,
          phone,
          "test-hash",
          "Example User",
          createdAt,
          creator,
        );
        await assert.rejects(users.update(user), { code: "USER_NOT_FOUND" });
        assert.equal(await users.findById(id), null);
        await users.insert(user);
        assert.deepEqual(
          (await users.findByEmail(email.getValue())).getAuditInfo(),
          user.getAuditInfo(),
        );

        user.updateProfile("Updated User", editor);
        await users.update(user);
        const stored = await users.findById(id);
        assert.equal(stored.fullName, "Updated User");
        assert.deepEqual(stored.getAuditInfo(), user.getAuditInfo());

        const differentPhone = PhoneNumber.create(`+85${suffix}`);
        await assert.rejects(
          tx.transaction(async (nested) => {
            const duplicate = User.create(
              randomUUID(),
              email,
              differentPhone,
              "test-hash",
              "Duplicate",
            );
            await new UserRepositoryDrizzle(nested).insert(duplicate);
          }),
          { code: "BUSINESS_RULE_VIOLATION" },
        );
        await assert.rejects(
          tx.transaction(async (nested) => {
            const duplicateId = User.create(
              id,
              new Email(`other-${id}@example.com`),
              differentPhone,
              "test-hash",
              "Duplicate ID",
            );
            await new UserRepositoryDrizzle(nested).insert(duplicateId);
          }),
          { code: "BUSINESS_RULE_VIOLATION" },
        );
        const malformedUserId = randomUUID();
        await tx.insert(userTable).values({
          id: malformedUserId,
          email: `legacy-${malformedUserId}@example.com`,
          phone: differentPhone.getValue(),
          password: "test-hash",
          fullName: " ",
        });

        server.listen(0, "127.0.0.1");
        await once(server, "listening");
        const url = `http://127.0.0.1:${server.address().port}/api/v1/users/${id}`;
        try {
          const found = await fetch(url, { headers: { connection: "close" } });
          assert.equal(found.status, 200);
          assert.deepEqual((await found.json()).data, {
            id,
            fullName: "Updated User",
          });
          const malformed = await fetch(url.replace(id, malformedUserId), {
            headers: { connection: "close" },
          });
          assert.equal(malformed.status, 500);
          assert.equal((await malformed.json()).errorCode, "INTERNAL_ERROR");

          user.markAsDeleted(editor);
          await users.update(user);
          assert.equal(await users.findById(id), null);
          const missing = await fetch(url, {
            headers: { connection: "close" },
          });
          assert.equal(missing.status, 404);
          await missing.json();
        } finally {
          await new Promise((resolve, reject) => {
            server.close((error) => (error ? reject(error) : resolve()));
            server.closeAllConnections();
          });
        }
        throw rolledBack;
      }),
      (error) => error === rolledBack,
    );
    assert.deepEqual(
      await db.select().from(userTable).where(eq(userTable.id, id)),
      [],
    );
  } finally {
    await pool.end();
  }
}

await verifyRepositories();
console.log(
  "PostgreSQL audit, uniqueness, soft deletion, rollback and HTTP lookup checks passed",
);
