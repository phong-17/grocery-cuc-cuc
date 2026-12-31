"use client";

import { Minus, Plus } from "lucide-react";
import { MAX_QUANTITY } from "@/lib/config";
import { cn } from "@/lib/cn";

export function Stepper({
  value,
  onChange,
  min = 0,
  label,
  showValue = false,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  label: string;
  showValue?: boolean;
}) {
  const button =
    "grid size-11 place-items-center rounded-full transition-colors disabled:opacity-35 disabled:cursor-not-allowed";
  return (
    <div className="flex items-center gap-1.5" role="group" aria-label={`Số lượng ${label}`}>
      {(value > min || showValue) && (
        <button
          type="button"
          className={cn(button, "border border-petal-300 bg-white text-petal-700 hover:bg-petal-100")}
          onClick={() => onChange(value - 1)}
          disabled={value <= min}
          aria-label={`Bớt 1 ${label}`}
        >
          <Minus className="size-5" aria-hidden="true" />
        </button>
      )}
      {showValue && (
        <span className="w-10 text-center text-xl font-bold tabular-nums">{value}</span>
      )}
      <button
        type="button"
        className={cn(button, "bg-petal-600 text-white hover:bg-petal-700")}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QUANTITY}
        aria-label={`Thêm 1 ${label}`}
      >
        <Plus className="size-5" aria-hidden="true" />
      </button>
      <span className="sr-only" aria-live="polite">
        {value}
      </span>
    </div>
  );
}
