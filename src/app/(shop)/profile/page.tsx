import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, PageSkeleton } from "@/components/ui/page";
import { requireUser } from "@/lib/auth";
import { PasswordForm, ProfileForm } from "./profile-forms";

export const metadata: Metadata = { title: "Cá nhân" };

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const user = await requireUser();
  return (
    <>
      <PageHeader title="Thông tin cá nhân" />
      <div className="grid items-start gap-6 md:grid-cols-2">
        <section className="card p-5 md:p-6">
          <h2 className="mb-4 text-2xl font-bold">Hồ sơ</h2>
          <ProfileForm user={user} />
        </section>
        <section className="card p-5 md:p-6">
          <h2 className="mb-4 text-2xl font-bold">Đổi mật khẩu</h2>
          <PasswordForm />
        </section>
      </div>
    </>
  );
}
