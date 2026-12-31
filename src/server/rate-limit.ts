import { createHash } from "node:crypto";
import { ipAddress } from "@vercel/functions";
import { eq, lt, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { rateLimits } from "@/db/schema";
import type { Database } from "@/db/types";
import { type ActionResult, failure } from "@/lib/action-state";

/** Băm khoá để không lưu IP hay tên đăng nhập người ta gõ vào. */
const hashed = (key: string) => createHash("sha256").update(key).digest("base64url");

/**
 * Đếm thêm một lượt cho `key`; trả về lỗi nếu đã quá `max` lượt trong `minutes` phút.
 * Đếm trong database vì Vercel chạy nhiều máy, bộ nhớ của từng máy không dùng chung được.
 */
export async function tooMany(
  db: Database,
  key: string,
  { max, minutes }: { max: number; minutes: number },
): Promise<ActionResult | null> {
  const expired = sql`${rateLimits.resetAt} <= now()`;
  const nextReset = sql`now() + make_interval(mins => ${minutes}::int)`;
  const [row] = await db
    .insert(rateLimits)
    .values({ key: hashed(key), count: 1, resetAt: nextReset })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${expired} then 1 else ${rateLimits.count} + 1 end`,
        resetAt: sql`case when ${expired} then ${nextReset} else ${rateLimits.resetAt} end`,
      },
    })
    .returning({
      count: rateLimits.count,
      waitMinutes: sql<number>`ceil(extract(epoch from ${rateLimits.resetAt} - now()) / 60)`.mapWith(
        Number,
      ),
    });

  // Nhân lúc mở một lượt đếm mới thì dọn các dòng đã hết hạn.
  if (row.count === 1) await db.delete(rateLimits).where(lt(rateLimits.resetAt, sql`now()`));
  if (row.count <= max) return null;
  return failure(`Bạn thao tác quá nhiều lần. Đợi khoảng ${row.waitMinutes} phút rồi thử lại nhé.`);
}

export async function clearLimit(db: Database, key: string): Promise<void> {
  await db.delete(rateLimits).where(eq(rateLimits.key, hashed(key)));
}

/** IP do Vercel ghi vào nên người dùng không giả được. */
export async function clientIp(): Promise<string> {
  const ip = ipAddress(await headers()) ?? "local";
  // Một máy dùng IPv6 đổi được địa chỉ trong cả dải /64, nên tính chung theo dải.
  return ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
}
