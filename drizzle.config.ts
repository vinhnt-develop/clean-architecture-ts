import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/infrastructure/database/drizzle/schema/index.ts",
  out: "./drizzle",
  tablesFilter: ["users"],
});
