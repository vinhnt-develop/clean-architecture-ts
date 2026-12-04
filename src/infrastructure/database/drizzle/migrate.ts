import "dotenv/config";
import { fileURLToPath } from "node:url";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { readDatabaseOptions } from "./connection-options.js";
import { createDatabase } from "./database.js";

async function runMigrations() {
  const { db, close } = createDatabase(readDatabaseOptions(process.env));
  try {
    await migrate(db, {
      migrationsFolder: fileURLToPath(
        new URL("../../../../drizzle/", import.meta.url),
      ),
    });
    console.log("Drizzle migrations applied");
  } finally {
    await close();
  }
}

runMigrations().catch((error: unknown) => {
  console.error("Drizzle migration failed:", error);
  process.exitCode = 1;
});
