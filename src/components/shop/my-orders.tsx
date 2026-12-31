"use client";

import { Pencil, QrCode } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import type { PaymentStatus } from "@/lib/orders";
import { Button } from "../ui/button";
import { Modal } from "../ui/modal";
import { EmptyState } from "../ui/page";
import { StatusBadge } from "../ui/status-badge";
import { EditOrderForm } from "./edit-order-form";
import { PaymentPanel } from "./payment-panel";

export type MyOrder = {
  id: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  note: string | null;
  status: PaymentStatus;
};

const sum = (orders: MyOrder[]) =>
  orders.reduce((total, order) => total + order.quantity * order.unitPrice, 0);

export function MyOrders({
  orders,
  editable,
  transferContent,
  className,
}: {
  orders: MyOrder[];
  editable: boolean;
  transferContent: string;
  className?: string;
}) {
  const [editing, setEditing] = useState<MyOrder | null>(null);
  const [paying, setPaying] = useState(false);

  if (orders.length === 0) {
    return (
      <div className={className}>
        <EmptyState title="Bạn không đặt món nào ngày này" />
      </div>
    );
  }

  const unpaid = orders.filter((order) => order.status === "unpaid");

  return (
    <section className={cn("card p-4 md:p-5", className)} aria-labelledby="my-orders-title">
      <h2 id="my-orders-title" className="text-2xl font-bold">
        Đơn của bạn
      </h2>

      <ul className="mt-1 divide-y divide-line">
        {orders.map((order) => (
          <li key={order.id} className="flex items-start gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-semibold break-words">
                {order.productName} <span className="whitespace-nowrap">× {order.quantity}</span>
              </p>
              {order.note && <p className="text-sm break-words text-ink-soft">{order.note}</p>}
              <div className="mt-1.5">
                <StatusBadge status={order.status} />
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="font-semibold tabular-nums">
                {formatMoney(order.quantity * order.unitPrice)}
              </span>
              {editable && order.status === "unpaid" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditing(order)}
                  aria-label={`Sửa ${order.productName}`}
                >
                  <Pencil className="size-4" aria-hidden="true" />
                  Sửa
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <dl className="flex items-baseline justify-between border-t border-line pt-3">
        <dt className="text-ink-soft">Tổng cộng</dt>
        <dd className="text-xl font-bold">{formatMoney(sum(orders))}</dd>
      </dl>

      {unpaid.length > 0 && (
        <Button className="mt-4 w-full" onClick={() => setPaying(true)}>
          <QrCode className="size-5" aria-hidden="true" />
          Thanh toán {formatMoney(sum(unpaid))}
        </Button>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.productName ?? ""}
      >
        {editing && (
          <EditOrderForm key={editing.id} order={editing} onDone={() => setEditing(null)} />
        )}
      </Modal>

      <Modal open={paying} onClose={() => setPaying(false)} title="Chuyển khoản">
        <PaymentPanel
          orderIds={unpaid.map((order) => order.id)}
          total={sum(unpaid)}
          transferContent={transferContent}
          onDone={() => setPaying(false)}
        />
      </Modal>
    </section>
  );
}
