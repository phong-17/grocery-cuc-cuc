import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// drizzle-kit đã tự nạp .env; dòng này nạp thêm cho trường hợp chỉ có .env.local.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
