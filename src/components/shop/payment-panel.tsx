"use client";

import { Copy, ImageOff } from "lucide-react";
import Image from "next/image";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { PAYMENT_QR_SRC } from "@/lib/config";
import { formatMoney } from "@/lib/format";
import { reportPayment } from "@/server/order-actions";
import { Button } from "../ui/button";
import { FormError } from "../ui/field";

export function PaymentPanel({
  orderIds,
  total,
  transferContent,
  onDone,
}: {
  orderIds: number[];
  total: number;
  transferContent: string;
  onDone: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  async function copyContent() {
    try {
      await navigator.clipboard.writeText(transferContent);
      toast.success("Đã sao chép nội dung chuyển khoản");
    } catch {
      setError("Trình duyệt không cho sao chép. Bạn giữ vào dòng nội dung để chép nhé.");
    }
  }

  return (
    <div className="space-y-4">
      {PAYMENT_QR_SRC ? (
        <Image
          src={PAYMENT_QR_SRC}
          alt="Mã QR chuyển khoản"
          width={600}
          height={600}
          unoptimized
          className="mx-auto max-h-[46dvh] w-auto rounded-2xl border border-line object-contain"
        />
      ) : (
        <div className="mx-auto grid aspect-square w-full max-w-56 place-items-center rounded-2xl bg-petal-100 p-6 text-center text-sm text-ink-soft">
          <span>
            <ImageOff className="mx-auto mb-2 size-7" aria-hidden="true" />
            Chưa có ảnh QR. Bạn hỏi admin số tài khoản nhé.
          </span>
        </div>
      )}

      <dl className="space-y-1 rounded-2xl bg-petal-100 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-ink-soft">Số tiền</dt>
          <dd className="text-2xl font-bold">{formatMoney(total)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-ink-soft">Nội dung</dt>
          <dd className="flex min-w-0 items-center gap-1">
            <span className="font-semibold break-all select-all">{transferContent}</span>
            <button
              type="button"
              onClick={copyContent}
              aria-label="Sao chép nội dung chuyển khoản"
              className="-mr-2.5 grid size-11 shrink-0 place-items-center rounded-full text-petal-700 hover:bg-petal-200"
            >
              <Copy className="size-4" aria-hidden="true" />
            </button>
          </dd>
        </div>
      </dl>

      <FormError message={error} />
      <Button
        className="w-full"
        pending={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await reportPayment({ orderIds, expectedTotal: total });
            if (!result.ok) return setError(result.message);
            toast.success(result.message);
            onDone();
          })
        }
      >
        Tôi đã chuyển khoản
      </Button>
      <p className="text-center text-sm text-ink-soft">
        Chỉ bấm sau khi chuyển xong. Đơn sẽ khoá sửa và chờ admin xác nhận.
      </p>
    </div>
  );
}
