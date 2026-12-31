import type { Metadata } from "next";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { RevenueSplit } from "@/components/admin/revenue-split";
import { EmptyState, PageHeader, PageSkeleton } from "@/components/ui/page";
import { UrlSelect } from "@/components/ui/url-select";
import { requireAdmin } from "@/lib/auth";
import { formatDayLong, isIsoDate, todayInVietnam } from "@/lib/dates";
import { formatMoney, formatNumber } from "@/lib/format";
import { guestFilter } from "@/lib/orders";
import { getDashboard, getDayOptions, getRecordDays } from "@/server/queries";

export const metadata: Metadata = { title: "Tổng quan" };

export default function DashboardPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardContent({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  await requireAdmin();
  const { date } = await searchParams;
  const orderDate = isIsoDate(date) ? date : null;
  const [{ totals, byProduct, debtors }, days, records] = await Promise.all([
    getDashboard(orderDate),
    getDayOptions(),
    orderDate ? null : getRecordDays(todayInVietnam()),
  ]);
  const maxQuantity = Math.max(1, ...byProduct.map((product) => product.quantity));
  // Tổng quan đang xem mọi ngày thì trang Đơn hàng cũng phải gộp mọi ngày.
  const dayQuery = `&date=${orderDate ?? "all"}`;

  return (
    <>
      <PageHeader
        title="Tổng quan"
        description={orderDate ? formatDayLong(orderDate) : "Tất cả các ngày đặt hàng"}
        actions={
          <div className="w-full sm:w-60">
            <UrlSelect
              name="date"
              label="Ngày"
              allLabel="Tất cả ngày"
              options={days.map((day) => ({
                value: day.orderDate,
                label: formatDayLong(day.orderDate),
              }))}
            />
          </div>
        }
      />

      {totals.quantity === 0 ? (
        <EmptyState title="Chưa có đơn nào">
          Tạo ngày ở trang Tạo ngày đặt hàng để mọi người bắt đầu đặt nhé.
        </EmptyState>
      ) : (
        <div className="grid gap-5 md:grid-cols-6">
          <Panel title="Tiền hàng" className="md:col-span-4">
            <RevenueSplit
              total={totals.amount}
              paid={totals.paid}
              pending={totals.pending}
              unpaid={totals.unpaid}
            />
          </Panel>

          <div className="grid grid-cols-2 gap-5 self-stretch md:col-span-2 md:grid-cols-1">
            <Stat label="Món đã đặt" value={formatNumber(totals.quantity)} />
            <Stat label="Người đặt" value={formatNumber(totals.buyers)} />
          </div>

          <Panel title="Số lượng từng món" className="md:col-span-6 lg:col-span-3">
            <table className="w-full">
              <thead className="sr-only">
                <tr>
                  <th>Món</th>
                  <th>Số lượng</th>
                  <th>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {byProduct.map((product) => (
                  <tr key={product.id}>
                    <th
                      scope="row"
                      className="w-2/5 py-2 pr-3 text-left leading-snug font-medium break-words"
                    >
                      {product.name}
                    </th>
                    <td className="py-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-4 min-w-1 rounded-r bg-petal-500"
                          style={{ width: `${(product.quantity / maxQuantity) * 75}%` }}
                          aria-hidden="true"
                        />
                        <span className="font-semibold">{formatNumber(product.quantity)}</span>
                      </div>
                    </td>
                    <td className="w-px py-2 pl-2 text-right text-sm whitespace-nowrap text-ink-soft tabular-nums">
                      {formatMoney(product.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>

          <Panel title="Chưa thanh toán" className="flex flex-col md:col-span-6 lg:col-span-3">
            {debtors.length === 0 ? (
              <p className="text-ink-soft">Không còn ai nợ. Tuyệt vời!</p>
            ) : (
              // Trên màn rộng danh sách cao bằng thẻ bên cạnh, dài hơn thì cuộn bên trong.
              <div className="relative flex-1 lg:min-h-72">
                <ul className="-my-1 max-h-96 divide-y divide-line overflow-y-auto lg:absolute lg:inset-0 lg:my-0 lg:max-h-none">
                  {debtors.map((debtor) => (
                    <li key={debtor.userId ?? guestFilter(debtor.name)}>
                      <Link
                        href={`/admin/orders?user=${debtor.userId ?? encodeURIComponent(guestFilter(debtor.name))}&status=unpaid${dayQuery}`}
                        className="flex min-h-12 items-center justify-between gap-3 rounded-lg px-1 py-1.5 hover:bg-petal-100"
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{debtor.name}</span>
                          {(debtor.phone || debtor.customerName) && (
                            <span className="block text-sm text-ink-soft">
                              {debtor.phone ?? "Không có tài khoản"}
                            </span>
                          )}
                        </span>
                        <span className="font-semibold tabular-nums">
                          {formatMoney(debtor.unpaid)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Panel>

          {records?.highest && (
            <RecordDay title="Ngày cao nhất" day={records.highest} />
          )}
          {records?.lowest && <RecordDay title="Ngày thấp nhất" day={records.lowest} />}
        </div>
      )}
    </>
  );
}

function Panel({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`card h-full min-w-0 p-5 ${className ?? ""}`}>
      <h2 className="mb-3 text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function RecordDay({
  title,
  day,
}: {
  title: string;
  day: { orderDate: string; quantity: number; amount: number };
}) {
  return (
    <Panel title={title} className="md:col-span-3">
      <p className="text-3xl font-semibold">{formatMoney(day.amount)}</p>
      <Link
        href={`/admin/orders?date=${day.orderDate}`}
        className="inline-flex min-h-11 items-center font-semibold text-petal-700 underline-offset-4 hover:underline"
      >
        {formatDayLong(day.orderDate)}
      </Link>
      <p className="text-ink-soft">{formatNumber(day.quantity)} món</p>
    </Panel>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card flex flex-col justify-center p-5">
      <p className="text-ink-soft">{label}</p>
      <p className="text-3xl font-semibold">{value}</p>
    </div>
  );
}
