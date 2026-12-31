"use client";

import { type ComponentProps, type ReactNode, useState, useTransition } from "react";
import { toast } from "sonner";
import type { ActionResult } from "@/lib/action-state";
import { Button } from "./button";
import { FormError } from "./field";
import { Modal } from "./modal";

type Props = Omit<ComponentProps<typeof Button>, "onClick" | "pending"> & {
  action: () => Promise<ActionResult>;
};

/** Nút chạy server action rồi hiện kết quả bằng toast. */
export function ActionButton({ action, ...props }: Props) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      {...props}
      pending={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await action();
          if (result.ok) toast.success(result.message);
          else toast.error(result.message);
        })
      }
    />
  );
}

/** Như ActionButton nhưng hỏi lại trước khi chạy. */
export function ConfirmButton({
  action,
  title,
  description,
  confirmLabel,
  ...props
}: Props & { title: string; description: ReactNode; confirmLabel: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  return (
    <>
      <Button
        {...props}
        onClick={() => {
          setError(undefined);
          setOpen(true);
        }}
      />
      <Modal open={open} onClose={() => setOpen(false)} title={title}>
        <div className="space-y-5">
          <div className="text-ink-soft">{description}</div>
          <FormError message={error} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Quay lại
            </Button>
            <Button
              variant="danger"
              pending={pending}
              onClick={() =>
                startTransition(async () => {
                  const result = await action();
                  if (!result.ok) return setError(result.message);
                  toast.success(result.message);
                  setOpen(false);
                })
              }
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
