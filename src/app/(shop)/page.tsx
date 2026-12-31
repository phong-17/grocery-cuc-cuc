import type { Metadata } from "next";
import { CalendarClock, Lock, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { DayPicker } from "@/components/shop/day-picker";
import { MyOrders } from "@/components/shop/my-orders";
import { OrderForm } from "@/components/shop/order-form";
import { EmptyState, PageHeader, PageSkeleton } from "@/components/ui/page";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { formatDayLong, formatDayMonth, formatDayShort, isIsoDate, todayInVietnam } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import { isDayEditable, lastEditDay, paymentStatus, transferContent } from "@/lib/orders";
import {
  getDayMenu,
  getLastOrderDate,
  getOrderDay,
  getUpcomingDays,
  getUserOrders,
  getUserUnpaidDays,
} from "@/server/queries";

export const metadata: Metadata = { title: "Đặt bánh" };

export default function OrderPage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OrderContent searchParams={searchParams} />
    </Suspense>
  );
}

async function OrderContent({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const user = await requireUser();
  const today = todayInVietnam();
  const { date } = await searchParams;
  const upcoming = await getUpcomingDays(today);

  // Mặc định: đợt gần nhất đang mở, rồi tới ngày user đặt gần đây nhất.
  const selected = isIsoDate(date)
    ? date
    : ((upcoming.find((d) => d.isOpen) ?? upcoming[0])?.orderDate ??
      (await getLastOrderDate(user.id)) ??
      today);

  const [day, products, orders, unpaidDays] = await Promise.all([
    upcoming.find((d) => d.orderDate === selected) ?? getOrderDay(selected),
    getDayMenu(selected),
    getUserOrders(user.id, selected),
    getUserUnpaidDays(user.id),
  ]);

  const editable = isDayEditable(day, today);
  const otherUnpaid = unpaidDays.filter((d) => d.orderDate !== selected);

  return (
    <>
      <PageHeader title={formatDayLong(selected)} description={day?.note} />

      <div className="mb-5 space-y-3">
        <DayPicker
          selected={selected}
          days={upcoming.map((d) => ({
            orderDate: d.orderDate,
            label: formatDayShort(d.orderDate),
            editable: isDayEditable(d, today),
          }))}
        />
        {day && (
          <p
            className={cn(
              "inline-flex items-center gap-2 rounded-2xl px-3.5 py-2 text-sm font-medium",
              editable ? "bg-leaf-soft text-leaf" : "bg-petal-200 text-ink",
            )}
          >
            {editable ? (
              <>
                <CalendarClock className="size-4 shrink-0" aria-hidden="true" />
                Đặt và sửa đến hết ngày {formatDayMonth(lastEditDay(selected))}, khi chưa thanh toán
              </>
            ) : (
              <>
                <Lock className="size-4 shrink-0" aria-hidden="true" />
                {day.isOpen ? "Đã hết hạn đặt và sửa đơn" : "Đã đóng nhận đơn"}
              </>
            )}
          </p>
        )}
        {otherUnpaid.length > 0 && (
          <div className="rounded-2xl bg-amber-soft px-3.5 py-2.5 text-sm text-amber">
            <p className="flex items-center gap-2 font-semibold">
              <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
              Bạn còn đơn chưa thanh toán
            </p>
            <ul className="mt-1 flex flex-wrap gap-x-4">
              {otherUnpaid.map((d) => (
                <li key={d.orderDate}>
                  <Link
                    href={`/?date=${d.orderDate}`}
                    className="inline-flex min-h-9 items-center font-semibold underline"
                  >
                    {formatDayShort(d.orderDate)}: {formatMoney(d.amount)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {!day ? (
        <EmptyState title="Chưa mở đặt cho ngày này">
          {upcoming.length > 0
            ? "Bạn chọn một trong các ngày đang nhận đơn ở trên nhé."
            : "Khi nào có đợt bánh mới, ngày đặt sẽ hiện ở đây."}
        </EmptyState>
      ) : (
        <div
          className={cn("grid items-start gap-6", editable && "md:grid-cols-[1fr_20rem] lg:grid-cols-[1fr_24rem]")}
        >
          {(orders.length > 0 || !editable) && (
            <MyOrders
              className={cn(editable && "md:order-2")}
              editable={editable}
              transferContent={transferContent(user.userName, selected)}
              orders={orders.map((order) => ({
                id: order.id,
                productName: order.productName,
                quantity: order.quantity,
                unitPrice: order.unitPrice,
                note: order.note,
                status: paymentStatus(order),
              }))}
            />
          )}
          {editable && (
            <OrderForm
              key={selected}
              orderDate={selected}
              products={products}
              className={cn(orders.length === 0 && "md:col-span-2")}
            />
          )}
        </div>
      )}
    </>
  );
}
