"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import { placeOrders } from "@/server/order-actions";
import { BlossomCount } from "../sakura";
import { Button } from "../ui/button";
import { TextField } from "../ui/field";
import { EmptyState } from "../ui/page";
import { Stepper } from "../ui/stepper";

type MenuItem = { id: number; name: string; price: number; note: string | null };

export function OrderForm({
  orderDate,
  products,
  className,
}: {
  orderDate: string;
  products: MenuItem[];
  className?: string;
}) {
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [note, setNote] = useState("");
  const [pending, startTransition] = useTransition();

  // Bỏ qua món vừa bị ngừng bán trong lúc đang chọn.
  const chosen = products.filter((product) => quantities[product.id] > 0);
  const count = chosen.reduce((sum, product) => sum + quantities[product.id], 0);
  const total = chosen.reduce((sum, product) => sum + quantities[product.id] * product.price, 0);

  function submit() {
    startTransition(async () => {
      const result = await placeOrders({
        orderDate,
        note,
        items: chosen.map((product) => ({
          productId: product.id,
          quantity: quantities[product.id],
        })),
      });
      if (!result.ok) {
        // Dùng toast: nếu admin vừa đóng đợt thì form này biến mất ngay sau đó.
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      setQuantities({});
      setNote("");
      // Đơn vừa đặt và nút thanh toán nằm phía trên thực đơn.
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (products.length === 0) {
    return (
      <div className={className}>
        <EmptyState title="Chưa có món nào">Admin sẽ thêm món vào thực đơn sớm thôi.</EmptyState>
      </div>
    );
  }

  return (
    <section className={className} aria-labelledby="menu-title">
      <h2 id="menu-title" className="mb-3 text-2xl font-bold">
        Chọn món
      </h2>
      <ul className="grid gap-3 lg:grid-cols-2">
        {products.map((product) => {
          const quantity = quantities[product.id] ?? 0;
          return (
            <li
              key={product.id}
              className={cn(
                "card flex items-center gap-3 p-3 transition-colors",
                quantity > 0 && "border-petal-400",
              )}
            >
              <BlossomCount count={quantity} />
              <div className="min-w-0 flex-1">
                <p className="leading-snug font-semibold break-words">{product.name}</p>
                {product.note && (
                  <p className="text-sm leading-snug text-ink-soft">{product.note}</p>
                )}
                <p className="font-semibold text-petal-700">{formatMoney(product.price)}</p>
              </div>
              <Stepper
                label={product.name}
                value={quantity}
                onChange={(value) => setQuantities((q) => ({ ...q, [product.id]: value }))}
              />
            </li>
          );
        })}
      </ul>

      {count > 0 && (
        <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-20 mt-4 animate-sheet space-y-3 rounded-3xl border border-petal-300 bg-white p-4 shadow-float md:bottom-4">
          <TextField
            label="Ghi chú"
            optional
            maxLength={200}
            placeholder="Ít ngọt, giao tầng 5..."
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="flex items-center justify-between gap-3">
            <p className="leading-tight">
              <span className="block text-sm text-ink-soft">{count} món</span>
              <span className="text-xl font-bold">{formatMoney(total)}</span>
            </p>
            <Button pending={pending} onClick={submit}>
              Đặt món
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
