import "server-only";
import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { db } from "@/db";
import { users } from "@/db/schema";
import { SESSION_COOKIE, SESSION_MAX_AGE, readSession, signSession } from "./session-token";

export type CurrentUser = {
  id: number;
  userName: string;
  role: "user" | "admin";
  birthYear: number | null;
  phone: string | null;
  note: string | null;
};

function passwordTag(passwordHash: string): string {
  return createHash("sha256").update(passwordHash).digest("hex").slice(0, 16);
}

export async function startSession(user: { id: number; passwordHash: string }): Promise<void> {
  const token = await signSession({ userId: user.id, passwordTag: passwordTag(user.passwordHash) });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  // Next dựng ngầm các trang có link trên màn hình, và dựng lại trang vừa mở để lưu tạm ở
  // trình duyệt. Dừng ở đây thì các lượt ngầm đó không chạm tới database.
  await connection();
  const session = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const [row] = await db.select().from(users).where(eq(users.id, session.userId));
  if (!row || passwordTag(row.passwordHash) !== session.passwordTag) return null;
  return {
    id: row.id,
    userName: row.userName,
    role: row.role,
    birthYear: row.birthYear,
    phone: row.phone,
    note: row.note,
  };
});

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/");
  return user;
}
