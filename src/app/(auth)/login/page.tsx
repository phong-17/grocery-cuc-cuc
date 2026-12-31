import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-5 text-3xl font-bold">Đăng nhập</h1>
      <LoginForm />
      <p className="mt-6 text-center text-ink-soft">
        Chưa có tài khoản?{" "}
        <Link href="/register" className="inline-block py-2 font-semibold text-petal-700 underline">
          Đăng ký
        </Link>
      </p>
      <p className="mt-2 text-center text-sm text-ink-soft">
        Quên mật khẩu thì nhắn admin đặt lại giúp nhé.
      </p>
    </>
  );
}
