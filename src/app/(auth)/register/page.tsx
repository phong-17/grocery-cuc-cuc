import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Đăng ký" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-5 text-3xl font-bold">Đăng ký</h1>
      <RegisterForm />
      <p className="mt-6 text-center text-ink-soft">
        Đã có tài khoản?{" "}
        <Link href="/login" className="inline-block py-2 font-semibold text-petal-700 underline">
          Đăng nhập
        </Link>
      </p>
    </>
  );
}
