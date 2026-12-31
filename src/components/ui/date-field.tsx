"use client";

import { CalendarDays } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/cn";
import { formatDayLong } from "@/lib/dates";
import { CalendarPopover } from "./calendar-popover";
import { FieldFrame, type FieldProps, describedBy } from "./field";

export function DateField({
  name,
  value,
  min,
  onChange,
  ...field
}: FieldProps & {
  name: string;
  value: string;
  min?: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const text = value ? formatDayLong(value) : "Chọn ngày";
  return (
    <FieldFrame id={id} {...field}>
      <input type="hidden" name={name} value={value} />
      <CalendarPopover value={value} min={min} onSelect={onChange}>
        <button
          id={id}
          type="button"
          aria-label={`${field.label}: ${text}`}
          className="input flex items-center justify-between gap-3 text-left"
          {...describedBy(id, field)}
        >
          <span className={cn(!value && "text-ink-soft")}>{text}</span>
          <CalendarDays className="size-5 shrink-0 text-petal-600" aria-hidden="true" />
        </button>
      </CalendarPopover>
    </FieldFrame>
  );
}
