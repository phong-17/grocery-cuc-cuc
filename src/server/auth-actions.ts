"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import { type ActionState, failure, invalid, success } from "@/lib/action-state";
import { endSession, requireUser, startSession } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  changePasswordSchema,
  loginSchema,
  profileSchema,
  registerSchema,
} from "@/lib/validation";
import { clearLimit, clientIp, tooMany } from "./rate-limit";

export async function login(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error);

  // Đồng nghiệp thường chung một IP mạng công ty nên giới hạn theo IP phải rộng tay.
  const ip = await clientIp();
  const perAccount = `login:${ip}:${parsed.data.userName}`;
  const limited =
    (await tooMany(db, perAccount, { max: 10, minutes: 15 })) ??
    (await tooMany(db, `login:${ip}`, { max: 100, minutes: 15 }));
  if (limited) return limited;

  const [user] = await db.select().from(users).where(eq(users.userName, parsed.data.userName));
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return failure("Tên đăng nhập hoặc mật khẩu chưa đúng.");
  }
  await clearLimit(db, perAccount);
  await startSession(user);
  redirect(user.role === "admin" ? "/admin" : "/");
}

export async function register(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error);

  const limited = await tooMany(db, `register:${await clientIp()}`, { max: 30, minutes: 60 });
  if (limited) return limited;

  const { password, ...profile } = parsed.data;
  const [user] = await db
    .insert(users)
    .values({ ...profile, passwordHash: await hashPassword(password) })
    .onConflictDoNothing({ target: users.userName })
    .returning();
  if (!user) return { ok: false, errors: { userName: "Tên này đã có người dùng" } };

  await startSession(user);
  redirect("/");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/login");
}

export async function updateProfile(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error);
  await db.update(users).set(parsed.data).where(eq(users.id, user.id));
  refresh();
  return success("Đã lưu thông tin");
}

export async function changePassword(_: ActionState, formData: FormData): Promise<ActionState> {
  const current = await requireUser();
  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error);

  const limited = await tooMany(db, `password:${current.id}`, { max: 10, minutes: 15 });
  if (limited) return limited;

  const [user] = await db.select().from(users).where(eq(users.id, current.id));
  if (!user || !(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) {
    return { ok: false, errors: { currentPassword: "Mật khẩu hiện tại chưa đúng" } };
  }
  const passwordHash = await hashPassword(parsed.data.newPassword);
  await db.update(users).set({ passwordHash }).where(eq(users.id, user.id));
  await startSession({ id: user.id, passwordHash });
  return success("Đã đổi mật khẩu");
}
