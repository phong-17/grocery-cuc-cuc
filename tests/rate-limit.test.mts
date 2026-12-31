import assert from "node:assert/strict";
import { after, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "../src/db/schema";
import { clearLimit, tooMany } from "../src/server/rate-limit";

const client = new PGlite();
const db = drizzle(client, { schema });
await migrate(db, { migrationsFolder: "drizzle" });
after(() => client.close());

const RULE = { max: 3, minutes: 15 };
const blocked = async (key: string) => (await tooMany(db, key, RULE)) !== null;

test("chặn từ lần thứ max + 1, mỗi khoá đếm riêng", async () => {
  assert.deepEqual(
    [await blocked("a"), await blocked("a"), await blocked("a"), await blocked("a")],
    [false, false, false, true],
  );
  assert.equal(await blocked("b"), false);
});

test("gửi dồn cùng lúc vẫn chỉ lọt đúng max lần", async () => {
  const results = await Promise.all(Array.from({ length: 20 }, () => blocked("c")));
  assert.equal(results.filter((isBlocked) => !isBlocked).length, 3);
});

test("hết giờ hoặc được xoá thì đếm lại, dòng hết hạn được dọn", async () => {
  assert.equal(await blocked("a"), true);
  await clearLimit(db, "a");
  assert.equal(await blocked("a"), false);

  await db.update(schema.rateLimits).set({ resetAt: new Date(Date.now() - 1000) });
  assert.equal(await blocked("c"), false);
  await tooMany(db, "moi", RULE);
  assert.equal((await db.select().from(schema.rateLimits)).length, 2);
});
