// Tạo tài khoản admin mặc định. Dùng: npm run db:seed
// Chạy lại nhiều lần cũng không sao: tài khoản đã có thì giữ nguyên, kể cả mật khẩu đã đổi.
import { eq } from "drizzle-orm";
import { users } from "../src/db/schema";
import { connect } from "./env.mts";

const ADMIN = {
  userName: "admin",
  // Chỉ lưu bản băm (scrypt, xem src/lib/password.ts) để mật khẩu không nằm dạng đọc được trong git.
  passwordHash:
    "78b81cbdcf4b6421d53cb250036efe48:eaa4eae5d4a5edd9c85c8876186ecd0b4bf082159c475f71f83136356b3c784c6c1b19f569c02b84938aa1bf81d0b981f448755445d07c8b1453fbccd8cd2441",
  role: "admin" as const,
};

const { db, close } = connect();
const created = await db
  .insert(users)
  .values(ADMIN)
  .onConflictDoNothing({ target: users.userName })
  .returning({ id: users.id });

if (created.length) {
  console.log(`Đã tạo tài khoản admin mặc định "${ADMIN.userName}".`);
} else {
  const [existing] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.userName, ADMIN.userName));
  if (existing.role === "admin") {
    console.log(`Tài khoản "${ADMIN.userName}" đã có, giữ nguyên mật khẩu hiện tại.`);
  } else {
    console.error(
      `Tên "${ADMIN.userName}" đang thuộc một tài khoản thường. Muốn nâng lên admin và đặt lại mật khẩu thì dùng npm run admin:create.`,
    );
    process.exitCode = 1;
  }
}
await close();
