import { CircleCheck, CircleDashed, Clock3 } from "lucide-react";
import { cn } from "@/lib/cn";
import type { PaymentStatus } from "@/lib/orders";

export const STATUS_LABEL: Record<PaymentStatus, string> = {
  unpaid: "Chưa thanh toán",
  pending: "Chờ xác nhận",
  paid: "Đã thanh toán",
};

const STYLE = {
  unpaid: { icon: CircleDashed, className: "bg-rose-soft text-rose" },
  pending: { icon: Clock3, className: "bg-amber-soft text-amber" },
  paid: { icon: CircleCheck, className: "bg-leaf-soft text-leaf" },
};

export function StatusBadge({ status }: { status: PaymentStatus }) {
  const { icon: Icon, className } = STYLE[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}
