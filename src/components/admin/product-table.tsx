"use client";

import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/db/schema";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import { saveProduct, setProductActive } from "@/server/admin-actions";
import { ActionButton } from "../ui/action-button";
import { Button } from "../ui/button";
import { DataTable } from "../ui/data-table";
import { FormError, TextField } from "../ui/field";
import { Modal } from "../ui/modal";
import { EmptyState, PageHeader } from "../ui/page";
import { useFormAction } from "../ui/use-form-action";

function SaleStatus({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        active ? "bg-leaf-soft text-leaf" : "bg-petal-100 text-ink-soft",
      )}
    >
      {active ? "Đang bán" : "Ngừng bán"}
    </span>
  );
}

function ProductActions({ product, onEdit }: { product: Product; onEdit: () => void }) {
  return (
    <>
      <Button size="sm" variant="ghost" onClick={onEdit} aria-label={`Sửa ${product.name}`}>
        <Pencil className="size-4" aria-hidden="true" />
        Sửa
      </Button>
      <ActionButton
        size="sm"
        variant="secondary"
        action={() => setProductActive(product.id, !product.isActive)}
      >
        {product.isActive ? "Ngừng bán" : "Bán lại"}
      </ActionButton>
    </>
  );
}

export function ProductTable({ products }: { products: Product[] }) {
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const close = () => setEditing(null);
  const product = editing === "new" ? undefined : (editing ?? undefined);

  return (
    <>
      <PageHeader
        title="Sản phẩm"
        actions={
          <Button onClick={() => setEditing("new")}>
            <Plus className="size-5" aria-hidden="true" />
            Thêm sản phẩm
          </Button>
        }
      />
      {products.length === 0 ? (
        <EmptyState title="Chưa có sản phẩm nào">
          Thêm món đầu tiên để mọi người có cái mà đặt nhé.
        </EmptyState>
      ) : (
        <DataTable
          columns={[
            { label: "Tên sản phẩm" },
            { label: "Ghi chú", className: "hidden @4xl:table-cell" },
            { label: "Giá", className: "text-right" },
            { label: "Trạng thái", className: "hidden @xl:table-cell" },
            { label: "Thao tác", className: "hidden @xl:table-cell", hideLabel: true },
          ]}
        >
          {products.map((item) => (
            <tr key={item.id}>
              <td>
                <p className={cn("font-semibold break-words", !item.isActive && "text-ink-soft")}>
                  {item.name}
                </p>
                {item.note && (
                  <p className="text-sm break-words text-ink-soft @4xl:hidden">{item.note}</p>
                )}
                <div className="@xl:hidden">
                  <div className="mt-2 mb-2.5">
                    <SaleStatus active={item.isActive} />
                  </div>
                  <div className="-ml-3.5 flex flex-wrap gap-1">
                    <ProductActions product={item} onEdit={() => setEditing(item)} />
                  </div>
                </div>
              </td>
              <td className="hidden text-ink-soft @4xl:table-cell">{item.note}</td>
              <td className="text-right font-semibold whitespace-nowrap tabular-nums">
                {formatMoney(item.price)}
              </td>
              <td className="hidden @xl:table-cell">
                <SaleStatus active={item.isActive} />
              </td>
              <td className="hidden @xl:table-cell">
                <div className="flex justify-end gap-1">
                  <ProductActions product={item} onEdit={() => setEditing(item)} />
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      )}
      <Modal
        open={editing !== null}
        onClose={close}
        title={product ? "Sửa sản phẩm" : "Thêm sản phẩm"}
      >
        <ProductForm key={product?.id ?? "new"} product={product} onDone={close} />
      </Modal>
    </>
  );
}

function ProductForm({ product, onDone }: { product?: Product; onDone: () => void }) {
  const { formProps, pending, errors, message } = useFormAction(saveProduct, onDone);
  return (
    <form {...formProps} className="space-y-4">
      {product && <input type="hidden" name="productId" value={product.id} />}
      <TextField
        label="Tên sản phẩm"
        name="name"
        placeholder="Bánh su kem"
        defaultValue={product?.name}
        error={errors.name}
      />
      <TextField
        label="Giá (đồng)"
        name="price"
        inputMode="numeric"
        placeholder="25000"
        defaultValue={product?.price}
        hint={product ? "Giá mới chỉ áp dụng cho đơn đặt sau khi lưu." : undefined}
        error={errors.price}
      />
      <TextField
        label="Ghi chú"
        name="note"
        optional
        maxLength={200}
        placeholder="Hộp 4 cái, vị vani"
        defaultValue={product?.note ?? ""}
        error={errors.note}
      />
      <FormError message={message} />
      <Button type="submit" pending={pending} className="w-full">
        {product ? "Lưu" : "Thêm sản phẩm"}
      </Button>
    </form>
  );
}
