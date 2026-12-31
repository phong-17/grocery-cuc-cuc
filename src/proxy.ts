import { type NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, readSession } from "@/lib/session-token";

/**
 * Chỉ để chuyển hướng sớm khi chưa đăng nhập, tránh nháy giao diện.
 * Quyền truy cập thật được kiểm tra trong requireUser / requireAdmin.
 */
export async function proxy(request: NextRequest) {
  if (request.method !== "GET") return NextResponse.next();
  const session = await readSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (session) return NextResponse.next();
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: ["/", "/profile", "/admin/:path*"],
};
