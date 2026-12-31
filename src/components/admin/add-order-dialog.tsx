"use client";

import { Plus } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { formatMoney } from "@/lib/format";
import { addOrders } from "@/server/admin-actions";
import { Button } from "../ui/button";
import { FormError, TextField } from "../ui/field";
import { Modal } from "../ui/modal";
import { SelectField } from "../ui/select-box";
import { Stepper } from "../ui/stepper";

type Props = {
  days: { orderDate: string; label: string; productIds: number[] }[];
  /** Đợt được chọn sẵn. */
  defaultDay: string;
  users: { id: number; name: string }[];
  products: { id: number; name: string; price: number; isActive: boolean }[];
};

const BUYER_TYPES = [
  { value: "account", label: "Có tài khoản" },
  { value: "guest", label: "Không có tài khoản" },
];

export function AddOrderButton(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        <Plus className="size-5" aria-hidden="true" />
        Thêm đơn
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Thêm đơn">
        <AddOrderForm {...props} onDone={() => setOpen(false)} />
      </Modal>
    </>
  );
}

/** Admin đặt hộ, cho người có tài khoản hoặc chỉ ghi tên. */
function AddOrderForm({ days, defaultDay, users, products, onDone }: Props & { onDone: () => void }) {
  const [orderDate, setOrderDate] = useState(defaultDay);
  const [buyer, setBuyer] = useState("account");
  const [userId, setUserId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string>();
  const [pending, startTransition] = useTransition();

  const day = days.find((d) => d.orderDate === orderDate);
  const menu = products.filter((p) => p.isActive && day?.productIds.includes(p.id));
  const chosen = menu.filter((p) => quantities[p.id] > 0);
  const total = chosen.reduce((sum, p) => sum + quantities[p.id] * p.price, 0);

  function submit() {
    startTransition(async () => {
      const result = await addOrders({
        orderDate,
        note,
        items: chosen.map((p) => ({ productId: p.id, quantity: quantities[p.id] })),
        ...(buyer === "account" ? { buyer, userId: Number(userId) } : { buyer, customerName }),
      });
      if (!result.ok) {
        setErrors(result.errors ?? {});
        setMessage(result.message);
        return;
      }
      toast.success(result.message);
      onDone();
    });
  }

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <SelectField
        label="Ngày đặt hàng"
        value={orderDate}
        options={days.map((d) => ({ value: d.orderDate, label: d.label }))}
        onChange={setOrderDate}
        error={errors.orderDate}
      />
      <SelectField
        label="Người đặt"
        value={buyer}
        options={BUYER_TYPES}
        onChange={(value) => {
          setBuyer(value);
          setErrors({});
        }}
      />
      {buyer === "account" ? (
        <SelectField
          label="Tài khoản"
          value={userId}
          placeholder="Chọn tài khoản"
          options={users.map((user) => ({ value: String(user.id), label: user.name }))}
          onChange={setUserId}
          error={userId ? undefined : errors.userId}
        />
      ) : (
        <TextField
          label="Tên người đặt"
          maxLength={60}
          autoComplete="off"
          placeholder="Chị Hoa kế toán"
          value={customerName}
          onChange={(event) => setCustomerName(event.target.value)}
          error={customerName.trim() ? undefined : errors.customerName}
        />
      )}

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Món</legend>
        {menu.length === 0 ? (
          <p className="text-ink-soft">Ngày này không còn món nào đang bán.</p>
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line px-3.5">
            {menu.map((product) => (
              <li key={product.id} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="leading-snug font-semibold break-words">{product.name}</p>
                  <p className="text-sm text-ink-soft">{formatMoney(product.price)}</p>
                </div>
                <Stepper
                  showValue
                  label={product.name}
                  value={quantities[product.id] ?? 0}
                  onChange={(value) => setQuantities((q) => ({ ...q, [product.id]: value }))}
                />
              </li>
            ))}
          </ul>
        )}
        {errors.items && chosen.length === 0 && (
          <p className="mt-1.5 text-sm font-medium text-rose">{errors.items}</p>
        )}
      </fieldset>

      <TextField
        label="Ghi chú"
        optional
        maxLength={200}
        placeholder="Ít ngọt, giao tầng 5..."
        value={note}
        onChange={(event) => setNote(event.target.value)}
        error={errors.note}
      />
      <FormError message={message} />
      <Button type="submit" pending={pending} className="w-full">
        Thêm đơn{total > 0 && ` ${formatMoney(total)}`}
      </Button>
    </form>
  );
}
