"use client";

import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { type ComponentProps, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { FieldFrame, type FieldProps, describedBy } from "./field";

export type SelectOption = { value: string; label: string };

/** Ô chọn một mục, dùng được cả trong hộp thoại. */
export function SelectBox({
  value,
  options,
  placeholder = "",
  onChange,
  className,
  ...trigger
}: {
  value: string;
  options: SelectOption[];
  placeholder?: string;
  onChange: (value: string) => void;
} & Omit<ComponentProps<"button">, "value" | "onChange" | "dir">) {
  const ref = useRef<HTMLButtonElement>(null);
  const [dialog, setDialog] = useState<HTMLElement | null>(null);
  const label = options.find((option) => option.value === value)?.label;

  return (
    <Select.Root
      value={value}
      onValueChange={onChange}
      // <dialog> luôn nằm trên cùng, nên danh sách mở từ hộp thoại phải nằm bên trong nó.
      onOpenChange={() => setDialog(ref.current?.closest("dialog") ?? null)}
    >
      <Select.Trigger
        ref={ref}
        className={cn("input flex items-center justify-between gap-2 text-left", className)}
        {...trigger}
      >
        <span className={cn("truncate", !label && "text-ink-soft")}>
          <Select.Value>{label ?? placeholder}</Select.Value>
        </span>
        <Select.Icon asChild>
          <ChevronDown className="size-5 shrink-0 text-petal-600" aria-hidden="true" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal container={dialog ?? undefined}>
        <Select.Content
          position="popper"
          sideOffset={6}
          collisionPadding={8}
          className="z-50 max-h-[min(22rem,var(--radix-select-content-available-height))] max-w-(--radix-select-content-available-width) min-w-(--radix-select-trigger-width) animate-drop overflow-hidden rounded-2xl border border-line bg-white text-ink shadow-float"
        >
          <Select.Viewport className="p-2">
            {options.map((option) => (
              <Select.Item
                key={option.value}
                value={option.value}
                className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2 outline-none select-none data-highlighted:bg-petal-100 data-[state=checked]:font-semibold data-[state=checked]:text-petal-700"
              >
                <Select.ItemText>{option.label}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check className="size-4" aria-hidden="true" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

export function SelectField({
  label,
  hint,
  error,
  optional,
  ...props
}: FieldProps & ComponentProps<typeof SelectBox>) {
  const id = useId();
  const field = { label, hint, error, optional };
  return (
    <FieldFrame id={id} {...field}>
      <SelectBox id={id} {...describedBy(id, field)} {...props} />
    </FieldFrame>
  );
}
