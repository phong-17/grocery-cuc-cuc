import { formatMoney } from "@/lib/format";
import { STATUS_LABEL } from "../ui/status-badge";

/** Tổng tiền hàng chia theo trạng thái thanh toán. */
export function RevenueSplit({
  total,
  paid,
  pending,
  unpaid,
}: {
  total: number;
  paid: number;
  pending: number;
  unpaid: number;
}) {
  const parts = [
    { key: "paid", label: STATUS_LABEL.paid, value: paid, color: "bg-leaf-fill" },
    { key: "pending", label: STATUS_LABEL.pending, value: pending, color: "bg-amber-fill" },
    { key: "unpaid", label: STATUS_LABEL.unpaid, value: unpaid, color: "bg-rose-fill" },
  ];
  return (
    <>
      <p className="text-4xl font-semibold md:text-5xl">{formatMoney(total)}</p>
      <div className="mt-4 flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
        {parts
          .filter((part) => part.value > 0)
          .map((part) => (
            <span
              key={part.key}
              className={part.color}
              style={{ flexGrow: part.value, flexBasis: 0 }}
            />
          ))}
      </div>
      <dl className="mt-4 grid gap-x-4 gap-y-2 sm:grid-cols-[auto_auto_auto] sm:justify-between">
        {parts.map((part) => (
          <div key={part.key} className="flex items-baseline justify-between gap-2 sm:block">
            <dt className="flex items-center gap-2 text-sm text-ink-soft">
              <span className={`size-2.5 rounded-full ${part.color}`} aria-hidden="true" />
              {part.label}
            </dt>
            <dd className="text-lg font-semibold">{formatMoney(part.value)}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
