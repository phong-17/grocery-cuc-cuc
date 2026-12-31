"use client";

import { CalendarSearch, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/cn";
import { CalendarPopover } from "../ui/calendar-popover";

/** Lọc theo đúng một ngày: chọn nhanh đợt sắp tới hoặc mở lịch để xem ngày bất kỳ. */
export function DayPicker({
  selected,
  days,
}: {
  selected: string;
  days: { orderDate: string; label: string; editable: boolean }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-2" aria-busy={pending}>
      {days.map((day) => {
        const current = day.orderDate === selected;
        return (
          <Link
            key={day.orderDate}
            href={`/?date=${day.orderDate}`}
            scroll={false}
            aria-current={current ? "date" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-1.5 rounded-full border px-4 font-semibold transition-colors",
              current
                ? "border-petal-600 bg-petal-600 text-white"
                : "border-petal-300 bg-white text-petal-700 hover:bg-petal-100",
            )}
          >
            {!day.editable && <Lock className="size-4" aria-label="Đã khoá" />}
            {day.label}
          </Link>
        );
      })}
      <CalendarPopover
        value={selected}
        onSelect={(date) =>
          startTransition(() => router.push(`/?date=${date}`, { scroll: false }))
        }
      >
        <button
          type="button"
          className="flex min-h-11 items-center gap-2 rounded-full border border-petal-300 bg-white px-4 font-semibold text-petal-700 transition-colors hover:bg-petal-100"
        >
          <CalendarSearch className="size-5 shrink-0" aria-hidden="true" />
          Ngày khác
        </button>
      </CalendarPopover>
    </div>
  );
}
