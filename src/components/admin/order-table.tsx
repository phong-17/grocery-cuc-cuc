"use client";

import { Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import type { PaymentStatus } from "@/lib/orders";
import { changePayment, deleteUnpaidOrder } from "@/server/admin-actions";
import { ActionButton, ConfirmButton } from "../ui/action-button";
import { DataTable } from "../ui/data-table";
import { StatusBadge } from "../ui/status-badge";

type AdminOrder = {
  id: number;
  dayLabel: string;
  buyerName: string;
  /** Người không có tài khoản, admin đặt hộ. */
  isGuest: boolean;
  productName: string;
  quantity: number;
  amount: number;
  note: string | null;
  status: PaymentStatus;
};

function OrderActions({ order }: { order: AdminOrder }) {
  if (order.status === "paid") {
    return (
      <ConfirmButton
        size="sm"
        variant="ghost"
        title="Bỏ xác nhận thanh toán?"
        description={`${order.productName} × ${order.quantity} của ${order.buyerName} sẽ quay về chưa thanh toán.`}
        confirmLabel="Bỏ xác nhận"
        action={() => changePayment([order.id], "unpay")}
      >
        Bỏ xác nhận
      </ConfirmButton>
    );
  }
  return (
    <>
      <ActionButton
        size="sm"
        variant="secondary"
        action={() => changePayment([order.id], "confirm")}
      >
        Đã nhận tiền
      </ActionButton>
      {order.status === "unpaid" && (
        <ConfirmButton
          size="sm"
          variant="ghost"
          aria-label={`Xoá đơn ${order.productName} của ${order.buyerName}`}
          title="Xoá đơn này?"
          description={`${order.productName} × ${order.quantity} của ${order.buyerName}, ${order.dayLabel}. Xoá rồi không khôi phục được.`}
          confirmLabel="Xoá đơn"
          action={() => deleteUnpaidOrder(order.id)}
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </ConfirmButton>
      )}
    </>
  );
}

export function OrderTable({ orders }: { orders: AdminOrder[] }) {
  return (
    <DataTable
      columns={[
        { label: "Người đặt" },
        { label: "Ngày", className: "hidden @4xl:table-cell" },
        { label: "Món", className: "hidden @xl:table-cell" },
        { label: "SL", className: "hidden text-right @xl:table-cell" },
        { label: "Thành tiền", className: "text-right" },
        { label: "Trạng thái", className: "hidden @4xl:table-cell" },
        { label: "Thao tác", className: "hidden @xl:table-cell", hideLabel: true },
      ]}
    >
      {orders.map((order) => (
        <tr key={order.id}>
          <td>
            <p className="font-semibold wrap-anywhere @4xl:wrap-normal">{order.buyerName}</p>
            {order.isGuest && <p className="text-sm text-ink-soft">Không có tài khoản</p>}
            <p className="text-sm text-ink-soft @4xl:hidden">{order.dayLabel}</p>
            <div className="mt-1 @xl:hidden">
              <p className="break-words">
                {order.productName} × {order.quantity}
              </p>
              {order.note && <p className="text-sm break-words text-ink-soft">{order.note}</p>}
              <div className="mt-2 mb-2.5">
                <StatusBadge status={order.status} />
              </div>
              <div
                className={cn("flex flex-wrap gap-1", order.status === "paid" && "-ml-3.5")}
              >
                <OrderActions order={order} />
              </div>
            </div>
          </td>
          <td className="hidden whitespace-nowrap @4xl:table-cell">{order.dayLabel}</td>
          <td className="hidden @xl:table-cell">
            {order.productName}
            {order.note && (
              <span className="block text-sm break-words text-ink-soft">{order.note}</span>
            )}
          </td>
          <td className="hidden text-right tabular-nums @xl:table-cell">{order.quantity}</td>
          <td className="text-right whitespace-nowrap">
            <span className="font-semibold tabular-nums">{formatMoney(order.amount)}</span>
            <div className="mt-1 hidden @xl:block @4xl:hidden">
              <StatusBadge status={order.status} />
            </div>
          </td>
          <td className="hidden @4xl:table-cell">
            <StatusBadge status={order.status} />
          </td>
          <td className="hidden @xl:table-cell">
            <div className="flex justify-end gap-1">
              <OrderActions order={order} />
            </div>
          </td>
        </tr>
      ))}
    </DataTable>
  );
}
