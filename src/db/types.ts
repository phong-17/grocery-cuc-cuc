import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import type * as schema from "./schema";

/** Kiểu chung cho mọi driver Postgres, để test chạy được trên PGlite. */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;
