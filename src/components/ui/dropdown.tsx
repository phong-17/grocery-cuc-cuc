"use client";

import * as Popover from "@radix-ui/react-popover";
import { type ReactElement, type ReactNode, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/** Khung nổi mở ra từ nút `trigger`, dùng được cả trong hộp thoại. */
export function Dropdown({
  open,
  onOpenChange,
  label,
  trigger,
  className,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  label: string;
  trigger: ReactElement;
  className?: string;
  children: ReactNode;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [dialog, setDialog] = useState<HTMLElement | null>(null);

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        // <dialog> luôn nằm trên cùng, nên khung mở từ hộp thoại phải nằm bên trong nó.
        setDialog(triggerRef.current?.closest("dialog") ?? null);
        onOpenChange(next);
      }}
    >
      <Popover.Trigger ref={triggerRef} asChild>
        {trigger}
      </Popover.Trigger>
      <Popover.Portal container={dialog ?? undefined}>
        <Popover.Content
          ref={contentRef}
          aria-label={label}
          sideOffset={6}
          collisionPadding={8}
          onOpenAutoFocus={(event) => {
            // Không nhảy thẳng vào ô nhập, kẻo điện thoại bật bàn phím lên che mất.
            event.preventDefault();
            const content = contentRef.current;
            if (!content?.contains(document.activeElement)) content?.focus();
          }}
          className={cn(
            "z-50 max-h-(--radix-popover-content-available-height) animate-drop overflow-y-auto rounded-2xl border border-line bg-white text-ink shadow-float outline-none",
            className,
          )}
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
