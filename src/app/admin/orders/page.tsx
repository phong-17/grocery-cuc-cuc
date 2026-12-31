import type { Metadata } from "next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CreateDayButton } from "@/components/admin/day-dialog";
import { AddOrderButton } from "@/components/admin/add-order-dialog";
import { DayTable } from "@/components/admin/day-table";
import { OrderTable } from "@/components/admin/order-table";
import { PendingPayments } from "@/components/admin/pending-payments";
import { buttonClass } from "@/components/ui/button";
import { EmptyState, PageHeader, PageSkeleton } from "@/components/ui/page";
import { STATUS_LABEL } from "@/components/ui/status-badge";
import { UrlSelect } from "@/components/ui/url-select";
import { requireAdmin } from "@/lib/auth";
import { addDays, formatDayLong, formatDayShort, isIsoDate, todayInVietnam } from "@/lib/dates";
import { formatMoney, formatNumber } from "@/lib/format";
import {
  type PaymentStatus,
  guestFilter,
  isDayEditable,
  parseGuestFilter,
  paymentStatus,
} from "@/lib/orders";
import {
  ORDERS_PER_PAGE,
  getDayOptions,
  getDaySummaries,
  getGuestNames,
  getOrders,
  getPendingPayments,
  getProductOptions,
  getUserOptions,
} from "@/server/queries";

export const metadata: Metadata = { title: "Đơn hàng" };

export default function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OrdersContent searchParams={searchParams} />
    </Suspense>
  );
}

function positiveInt(value: string | string[] | undefined): number | null {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 && number <= 2_147_483_647 ? number : null;
}

async function OrdersContent({
  searchParams,
}: Pick<PageProps<"/admin/orders">, "searchParams">) {
  await requireAdmin();
  const today = todayInVietnam();
  const params = await searchParams;
  const filters = {
    orderDate: isIsoDate(params.date) ? params.date : null,
    userId: positiveInt(params.user),
    customerName: parseGuestFilter(params.user),
    productId: positiveInt(params.product),
    status:
      typeof params.status === "string" && Object.hasOwn(STATUS_LABEL, params.status)
        ? (params.status as PaymentStatus)
        : null,
  };
  const page = positiveInt(params.page) ?? 1;

  const [dayOptions, days, pending, { rows, totals }, users, guests, products] = await Promise.all([
    getDayOptions(),
    getDaySummaries(today, 3),
    getPendingPayments(),
    getOrders(filters, page),
    getUserOptions(),
    getGuestNames(),
    getProductOptions(),
  ]);

  const pageCount = Math.max(1, Math.ceil(totals.count / ORDERS_PER_PAGE));
  const pageHref = (target: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (typeof value === "string" && key !== "page") query.set(key, value);
    }
    query.set("page", String(target));
    return `/admin/orders?${query}`;
  };

  // Đợt sắp tới xếp gần nhất trước, sau đó là vài đợt vừa qua.
  const upcoming = days.filter((day) => day.orderDate >= today).reverse();
  const recent = days.filter((day) => day.orderDate < today);

  return (
    <>
      <PageHeader
        title="Đơn hàng"
        actions={
          <div className="flex flex-wrap gap-2">
            {days.length > 0 && (
              <AddOrderButton
                days={days.map((day) => ({
                  orderDate: day.orderDate,
                  label: formatDayLong(day.orderDate),
                  productIds: day.productIds,
                }))}
                defaultDay={(upcoming[0] ?? days[0]).orderDate}
                users={users}
                products={products}
              />
            )}
            <CreateDayButton minDate={addDays(today, 1)} products={products} />
          </div>
        }
      />

      <div className="space-y-7">
        <section aria-labelledby="days-title">
          <h2 id="days-title" className="mb-3 text-2xl font-bold">
            Đợt đặt
          </h2>
          {days.length === 0 ? (
            <EmptyState title="Chưa mở đợt nào">
              Bấm “Tạo đợt đặt” rồi chọn ngày bạn làm bánh. Mọi người sẽ đặt được đến hết ngày hôm
              trước.
            </EmptyState>
          ) : (
            <DayTable
              minDate={addDays(today, 1)}
              products={products}
              days={[...upcoming, ...recent].map((day) => ({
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
        </section>

        {pending.length > 0 && (
          <PendingPayments
            payments={pending.map((payment) => ({
              ...payment,
              dayLabel: formatDayShort(payment.orderDate),
            }))}
          />
        )}

        <section aria-labelledby="orders-title">
          <h2 id="orders-title" className="mb-3 scroll-mt-20 text-2xl font-bold">
            Danh sách đơn
          </h2>
          <div className="card @container mb-4 p-4 md:p-5">
            <div className="grid grid-cols-2 gap-x-3 gap-y-4 @3xl:grid-cols-4 @3xl:gap-x-4">
              <UrlSelect
                name="date"
                label="Ngày"
                allLabel="Tất cả"
                options={dayOptions.map((day) => ({
                  value: day.orderDate,
                  label: formatDayLong(day.orderDate),
                }))}
              />
              <UrlSelect
                name="user"
                label="Người đặt"
                allLabel="Tất cả"
                options={[
                  ...users.map((user) => ({ value: String(user.id), label: user.name })),
                  ...guests.map((name) => ({ value: guestFilter(name), label: `${name} (khách)` })),
                ]}
              />
              <UrlSelect
                name="product"
                label="Sản phẩm"
                allLabel="Tất cả"
                options={products.map((product) => ({
                  value: String(product.id),
                  label: product.name,
                }))}
              />
              <UrlSelect
                name="status"
                label="Trạng thái"
                allLabel="Tất cả"
                options={Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label }))}
              />
            </div>
          </div>

          <p className="mb-3 text-ink-soft" aria-live="polite">
            {formatNumber(totals.count)} đơn, {formatNumber(totals.quantity)} món, tổng{" "}
            <span className="font-semibold text-ink">{formatMoney(totals.amount)}</span>
          </p>

          {rows.length === 0 ? (
            <EmptyState title="Không có đơn nào khớp">
              Thử đổi hoặc bỏ bớt bộ lọc phía trên nhé.
            </EmptyState>
          ) : (
            <OrderTable
              orders={rows.map((order) => ({
                id: order.id,
                dayLabel: formatDayShort(order.orderDate),
                buyerName: order.buyerName,
                isGuest: order.isGuest,
                productName: order.productName,
                quantity: order.quantity,
                amount: order.quantity * order.unitPrice,
                note: order.note,
                status: paymentStatus(order),
              }))}
            />
          )}

          {pageCount > 1 && (
            <nav aria-label="Phân trang" className="mt-4 flex items-center justify-center gap-3">
              {page > 1 && (
                <Link
                  href={pageHref(page - 1)}
                  aria-label="Trang trước"
                  className={buttonClass({ variant: "secondary", size: "icon" })}
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </Link>
              )}
              <span className="text-ink-soft">
                Trang {page} / {pageCount}
              </span>
              {page < pageCount && (
                <Link
                  href={pageHref(page + 1)}
                  aria-label="Trang sau"
                  className={buttonClass({ variant: "secondary", size: "icon" })}
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </Link>
              )}
            </nav>
          )}
        </section>
      </div>
    </>
  );
}
