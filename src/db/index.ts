import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pool?: Pool };

function createPool() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
  // Kết nối rảnh bị Neon đóng khi database ngủ; không bắt lỗi này thì process sẽ crash.
  pool.on("error", (error) => console.error("Postgres idle client error", error));
  attachDatabasePool(pool);
  return pool;
}

const pool = (globalForDb.pool ??= createPool());

export const db = drizzle(pool, { schema });
