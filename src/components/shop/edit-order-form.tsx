"use client";

import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { formatMoney } from "@/lib/format";
import { deleteOrder, updateOrder } from "@/server/order-actions";
import { Button } from "../ui/button";
import { FormError, TextField } from "../ui/field";
import { Stepper } from "../ui/stepper";
import { useFormAction } from "../ui/use-form-action";
import type { MyOrder } from "./my-orders";

export function EditOrderForm({ order, onDone }: { order: MyOrder; onDone: () => void }) {
  const [quantity, setQuantity] = useState(order.quantity);
  const { formProps, pending, errors, message } = useFormAction(updateOrder, onDone);
  const [deleting, startDelete] = useTransition();
  const [deleteError, setDeleteError] = useState<string>();

  return (
    <form {...formProps} className="space-y-5">
      <input type="hidden" name="orderId" value={order.id} />
      <input type="hidden" name="quantity" value={quantity} />
      <div className="flex items-center justify-between gap-3">
        <Stepper label={order.productName} value={quantity} min={1} showValue onChange={setQuantity} />
        <span className="text-xl font-bold">{formatMoney(quantity * order.unitPrice)}</span>
      </div>
      <TextField
        label="Ghi chú"
        name="note"
        optional
        maxLength={200}
        defaultValue={order.note ?? ""}
        error={errors.note}
      />
      <FormError message={errors.quantity ?? message ?? deleteError} />
      <div className="flex justify-between gap-2">
        <Button
          variant="ghost"
          pending={deleting}
          disabled={pending}
          onClick={() =>
            startDelete(async () => {
              const result = await deleteOrder(order.id);
              if (!result.ok) return setDeleteError(result.message);
              toast.success(result.message);
              onDone();
            })
          }
        >
          {!deleting && <Trash2 className="size-4" aria-hidden="true" />}
          Huỷ món
        </Button>
        <Button type="submit" pending={pending} disabled={deleting}>
          Lưu
        </Button>
      </div>
    </form>
  );
}
