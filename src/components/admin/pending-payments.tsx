"use client";

import { formatMoney } from "@/lib/format";
import { changePayment } from "@/server/admin-actions";
import { ActionButton, ConfirmButton } from "../ui/action-button";
import { DataTable } from "../ui/data-table";

type PendingPayment = {
  userId: number;
  userName: string;
  orderDate: string;
  dayLabel: string;
  amount: number;
  orderIds: number[];
  items: string;
};

function PaymentActions({ payment }: { payment: PendingPayment }) {
  return (
    <>
      <ActionButton size="sm" action={() => changePayment(payment.orderIds, "confirm")}>
        Đã nhận tiền
      </ActionButton>
      <ConfirmButton
        size="sm"
        variant="ghost"
        title="Chưa nhận được tiền?"
        description={`Đơn của ${payment.userName} sẽ quay về chưa thanh toán, bạn ấy có thể sửa hoặc báo chuyển lại.`}
        confirmLabel="Chuyển về chưa thanh toán"
        action={() => changePayment(payment.orderIds, "reject")}
      >
        Chưa nhận
      </ConfirmButton>
    </>
  );
}

/** Các khoản chờ đối chiếu sao kê, gộp theo từng lần chuyển của mỗi người. */
export function PendingPayments({ payments }: { payments: PendingPayment[] }) {
  return (
    <section aria-labelledby="pending-title">
      <h2 id="pending-title" className="mb-3 flex items-center gap-2.5 text-2xl font-bold">
        Chờ xác nhận tiền
        <span className="rounded-full bg-amber-soft px-3 py-0.5 font-sans text-base text-amber">
          {payments.length}
        </span>
      </h2>
      <DataTable
        columns={[
          { label: "Người chuyển" },
          { label: "Ngày", className: "hidden @3xl:table-cell" },
          { label: "Món", className: "hidden @xl:table-cell" },
          { label: "Số tiền", className: "text-right" },
          { label: "Thao tác", className: "hidden @xl:table-cell", hideLabel: true },
        ]}
      >
        {payments.map((payment) => (
          <tr key={`${payment.userId}-${payment.orderDate}`}>
            <td>
              <p className="font-semibold break-all @4xl:break-normal">{payment.userName}</p>
              <p className="text-sm text-ink-soft @3xl:hidden">{payment.dayLabel}</p>
              <div className="@xl:hidden">
                <p className="mt-1 mb-2.5 break-words">{payment.items}</p>
                <div className="flex flex-wrap gap-1">
                  <PaymentActions payment={payment} />
                </div>
              </div>
            </td>
            <td className="hidden whitespace-nowrap @3xl:table-cell">{payment.dayLabel}</td>
            <td className="hidden @xl:table-cell">{payment.items}</td>
            <td className="text-right font-semibold whitespace-nowrap tabular-nums">
              {formatMoney(payment.amount)}
            </td>
            <td className="hidden @xl:table-cell">
              <div className="flex justify-end gap-1">
                <PaymentActions payment={payment} />
              </div>
            </td>
          </tr>
        ))}
      </DataTable>
    </section>
  );
}
