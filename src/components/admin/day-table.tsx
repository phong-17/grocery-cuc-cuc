"use client";

import { CalendarCheck, Lock, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { formatMoney, formatNumber } from "@/lib/format";
import { deleteOrderDay, setOrderDayOpen } from "@/server/admin-actions";
import { ActionButton, ConfirmButton } from "../ui/action-button";
import { Button } from "../ui/button";
import { DataTable } from "../ui/data-table";
import { Modal } from "../ui/modal";
import { DayForm, type ProductOption } from "./day-dialog";

type Day = {
  orderDate: string;
  label: string;
  note: string | null;
  productIds: number[];
  isOpen: boolean;
  orderCount: number;
  quantity: number;
  amount: number;
  /** User còn đặt được. */
  accepting: boolean;
  /** Đã tới hoặc qua ngày. */
  expired: boolean;
};

function DayStatus({ day }: { day: Day }) {
  const Icon = day.accepting ? CalendarCheck : Lock;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        day.accepting ? "bg-leaf-soft text-leaf" : "bg-petal-100 text-ink-soft",
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {day.accepting ? "Đang nhận đơn" : day.expired ? "Đã hết hạn đặt" : "Đã đóng"}
    </span>
  );
}

function DayActions({ day, onEdit }: { day: Day; onEdit: () => void }) {
  return (
    <>
      {day.orderCount === 0 && (
        <ConfirmButton
          size="sm"
          variant="ghost"
          aria-label={`Xoá ngày ${day.label}`}
          title="Xoá ngày đặt hàng?"
          description={`${day.label} chưa có đơn nào.`}
          confirmLabel="Xoá ngày"
          action={() => deleteOrderDay(day.orderDate)}
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </ConfirmButton>
      )}
      <Button size="sm" variant="ghost" onClick={onEdit} aria-label={`Sửa ngày ${day.label}`}>
        <Pencil className="size-4" aria-hidden="true" />
        Sửa
      </Button>
      {!day.expired && (
        <ActionButton
          size="sm"
          variant="secondary"
          action={() => setOrderDayOpen(day.orderDate, !day.isOpen)}
        >
          {day.isOpen ? "Đóng nhận đơn" : "Mở lại"}
        </ActionButton>
      )}
    </>
  );
}

export function DayTable({
  days,
  products,
  minDate,
}: {
  days: Day[];
  products: ProductOption[];
  minDate: string;
}) {
  const [editing, setEditing] = useState<Day | null>(null);
  return (
    <>
      <DataTable
        columns={[
          { label: "Ngày" },
          { label: "Trạng thái", className: "hidden @3xl:table-cell" },
          { label: "Số món", className: "hidden text-right @xl:table-cell" },
          { label: "Tổng tiền", className: "text-right" },
          { label: "Thao tác", className: "hidden @xl:table-cell", hideLabel: true },
        ]}
      >
        {days.map((day) => (
          <tr key={day.orderDate}>
            <td>
              <Link
                href={`/admin/orders?date=${day.orderDate}#orders-title`}
                className="font-semibold underline-offset-4 hover:underline"
              >
                {day.label}
              </Link>
              {day.note && <p className="text-sm break-words text-ink-soft">{day.note}</p>}
              <p className="line-clamp-2 text-sm text-ink-soft">
                Bán:{" "}
                {products
                  .filter((product) => day.productIds.includes(product.id))
                  .map((product) => product.name)
                  .join(", ")}
              </p>
              <div className="mt-1.5 @3xl:hidden">
                <DayStatus day={day} />
              </div>
              <div className="mt-2.5 -ml-3.5 flex flex-wrap gap-1 @xl:hidden">
                <DayActions day={day} onEdit={() => setEditing(day)} />
              </div>
            </td>
            <td className="hidden @3xl:table-cell">
              <DayStatus day={day} />
            </td>
            <td className="hidden text-right tabular-nums @xl:table-cell">
              {formatNumber(day.quantity)}
            </td>
            <td className="text-right whitespace-nowrap tabular-nums">
              <span className="font-semibold">{formatMoney(day.amount)}</span>
              <span className="block text-sm text-ink-soft @xl:hidden">
                {formatNumber(day.quantity)} món
              </span>
            </td>
            <td className="hidden @xl:table-cell">
              <div className="flex flex-wrap justify-end gap-1 @3xl:flex-nowrap">
                <DayActions day={day} onEdit={() => setEditing(day)} />
              </div>
            </td>
          </tr>
        ))}
      </DataTable>
      <Modal open={editing !== null} onClose={() => setEditing(null)} title="Sửa ngày đặt hàng">
        {editing && (
          <DayForm
            key={editing.orderDate}
            minDate={minDate}
            products={products}
            day={editing}
            onDone={() => setEditing(null)}
          />
        )}
      </Modal>
    </>
  );
}
