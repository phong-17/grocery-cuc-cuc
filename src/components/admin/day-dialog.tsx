"use client";

import { CalendarPlus } from "lucide-react";
import { useState } from "react";
import { saveOrderDay } from "@/server/admin-actions";
import { Button } from "../ui/button";
import { DateField } from "../ui/date-field";
import { FormError, TextField } from "../ui/field";
import { Modal } from "../ui/modal";
import { MultiSelectField } from "../ui/multi-select-field";
import { useFormAction } from "../ui/use-form-action";

export type ProductOption = { id: number; name: string; isActive: boolean };

export function DayForm({
  minDate,
  products,
  day,
  onDone,
}: {
  minDate: string;
  products: ProductOption[];
  day?: { orderDate: string; note: string | null; productIds: number[] };
  onDone: () => void;
}) {
  const { formProps, pending, errors, message } = useFormAction(saveOrderDay, onDone);
  const [date, setDate] = useState(day?.orderDate ?? "");
  const [productIds, setProductIds] = useState(day?.productIds ?? []);
  // Món đã ngừng bán chỉ hiện nếu nó nằm sẵn trong thực đơn của đợt.
  const options = products.filter((p) => p.isActive || day?.productIds.includes(p.id));
  return (
    <form {...formProps} className="space-y-4">
      {day && <input type="hidden" name="currentDate" value={day.orderDate} />}
      <DateField
        label="Ngày làm bánh"
        name="orderDate"
        min={minDate}
        value={date}
        onChange={setDate}
        hint={
          day
            ? "Đổi ngày thì các đơn đã đặt sẽ chuyển theo ngày mới."
            : "Mọi người đặt và sửa đơn được đến hết ngày hôm trước."
        }
        error={date ? undefined : errors.orderDate}
      />
      <MultiSelectField
        label="Các món bán ngày này"
        name="productIds"
        options={options.map((p) => ({
          value: p.id,
          label: p.isActive ? p.name : `${p.name} (ngừng bán)`,
        }))}
        value={productIds}
        onChange={setProductIds}
        placeholder="Chọn món"
        emptyText="Chưa có sản phẩm nào. Bạn thêm ở trang Sản phẩm trước nhé."
        hint={day ? "Bỏ món nào thì các đơn đã đặt món đó vẫn giữ nguyên." : undefined}
        error={productIds.length > 0 ? undefined : errors.productIds}
      />
      <TextField
        label="Lời nhắn cho mọi người"
        name="note"
        optional
        maxLength={200}
        placeholder="Tuần này có bánh su kem nha"
        defaultValue={day?.note ?? ""}
        error={errors.note}
      />
      <FormError message={message} />
      <Button type="submit" pending={pending} className="w-full">
        {day ? "Lưu" : "Tạo ngày"}
      </Button>
    </form>
  );
}

export function CreateDayButton({
  minDate,
  products,
}: {
  minDate: string;
  products: ProductOption[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <CalendarPlus className="size-5" aria-hidden="true" />
        Tạo ngày mới
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Tạo ngày đặt hàng">
        <DayForm minDate={minDate} products={products} onDone={() => setOpen(false)} />
      </Modal>
    </>
  );
}
