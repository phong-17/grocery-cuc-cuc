import type { Metadata } from "next";
import { Suspense } from "react";
import { UserTable } from "@/components/admin/user-table";
import { PageHeader, PageSkeleton } from "@/components/ui/page";
import { requireAdmin } from "@/lib/auth";
import { getUsersWithTotals } from "@/server/queries";

export const metadata: Metadata = { title: "Người dùng" };

export default function UsersPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <UsersContent />
    </Suspense>
  );
}

async function UsersContent() {
  const admin = await requireAdmin();
  const users = await getUsersWithTotals();
  return (
    <>
      <PageHeader title="Người dùng" description={`${users.length} tài khoản`} />
      <UserTable users={users} currentUserId={admin.id} />
    </>
  );
}
