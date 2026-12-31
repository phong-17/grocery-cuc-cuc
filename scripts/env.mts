import { existsSync } from "node:fs";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../src/db/schema";

export function connect() {
  // .env.local được ưu tiên hơn .env; biến đã đặt sẵn trong môi trường thì giữ nguyên.
  for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);
  if (!process.env.DATABASE_URL) {
    console.error("Thiếu DATABASE_URL. Xem hướng dẫn trong HUONG-DAN.md.");
    process.exit(1);
  }
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  return { db: drizzle(pool, { schema }), close: () => pool.end() };
}
