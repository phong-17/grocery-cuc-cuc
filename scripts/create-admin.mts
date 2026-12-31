// Tạo tài khoản admin, hoặc nâng quyền và đặt lại mật khẩu nếu tài khoản đã có.
// Dùng: npm run admin:create -- <user_name> <mật khẩu>
import { users } from "../src/db/schema";
import { hashPassword } from "../src/lib/password";
import { registerSchema } from "../src/lib/validation";
import { connect } from "./env.mts";

const [userName, password] = process.argv.slice(2);
const parsed = registerSchema.pick({ userName: true, password: true }).safeParse({ userName, password });
if (!parsed.success) {
  console.error("Dùng: npm run admin:create -- <user_name> <mật khẩu>");
  for (const issue of parsed.error.issues) console.error(`- ${String(issue.path[0])}: ${issue.message}`);
  process.exit(1);
}

const { db, close } = connect();
const passwordHash = await hashPassword(parsed.data.password);
await db
  .insert(users)
  .values({ userName: parsed.data.userName, passwordHash, role: "admin" })
  .onConflictDoUpdate({ target: users.userName, set: { passwordHash, role: "admin" } });
await close();
console.log(`Xong. Đăng nhập bằng "${parsed.data.userName}".`);
