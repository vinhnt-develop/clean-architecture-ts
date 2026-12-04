import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import type { PoolConfig, QueryConfig } from "pg";

export function createDatabase(options: PoolConfig) {
  const pool = new pg.Pool(options);
  return {
    db: drizzle({ client: pool }),
    pool,
    async check(): Promise<void> {
      const probe: QueryConfig & { query_timeout: number } = {
        text: "SELECT 1",
        query_timeout: 2_000,
      };
      await pool.query(probe);
    },
    close: () => pool.end(),
  };
}

export type Database = ReturnType<typeof createDatabase>["db"];
