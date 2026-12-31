import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CreateDayButton } from "@/components/admin/day-dialog";
import { DayTable } from "@/components/admin/day-table";
import { EmptyState, PageHeader, PageSkeleton } from "@/components/ui/page";
import { Pagination } from "@/components/ui/pagination";
import { requireAdmin } from "@/lib/auth";
import { addDays, formatDayLong, todayInVietnam } from "@/lib/dates";
import { isDayEditable } from "@/lib/orders";
import { positiveInt } from "@/lib/params";
import { DAYS_PER_PAGE, getDayPage, getProductOptions } from "@/server/queries";

export const metadata: Metadata = { title: "Tạo ngày đặt hàng" };

export default function DaysPage({ searchParams }: PageProps<"/admin/days">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DaysContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DaysContent({ searchParams }: Pick<PageProps<"/admin/days">, "searchParams">) {
  await requireAdmin();
  const today = todayInVietnam();
  const page = positiveInt((await searchParams).page) ?? 1;
  const [{ total, days }, products] = await Promise.all([
    getDayPage(today, page),
    getProductOptions(),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / DAYS_PER_PAGE));
  // Xoá ngày cuối cùng của trang cuối thì lùi về trang còn dữ liệu.
  if (page > pageCount) redirect(`/admin/days?page=${pageCount}`);
  const minDate = addDays(today, 1);

  return (
    <>
      <PageHeader
        title="Tạo ngày đặt hàng"
        actions={<CreateDayButton minDate={minDate} products={products} />}
      />

      {total === 0 ? (
        <EmptyState title="Chưa có ngày nào">
          Bấm “Tạo ngày mới” rồi chọn ngày bạn làm bánh. Mọi người sẽ đặt được đến hết ngày hôm
          trước.
        </EmptyState>
      ) : (
        <DayTable
          minDate={minDate}
          products={products}
          days={days.map((day) => ({
            orderDate: day.orderDate,
            label: formatDayLong(day.orderDate),
            note: day.note,
            productIds: day.productIds,
            isOpen: day.isOpen,
            orderCount: day.orderCount,
            quantity: day.quantity,
            amount: day.amount,
            accepting: isDayEditable(day, today),
            expired: day.orderDate <= today,
          }))}
        />
      )}
      <Pagination
        page={page}
        pageCount={pageCount}
        hrefFor={(target) => `/admin/days?page=${target}`}
      />
    </>
  );
}
