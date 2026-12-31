"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactElement, useState } from "react";
import { DayPicker } from "react-day-picker";
import { vi } from "react-day-picker/locale/vi";
import { WEEKDAYS_SHORT, todayInVietnam } from "@/lib/dates";
import { buttonClass } from "./button";
import { Dropdown } from "./dropdown";

const toDate = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const toIso = (date: Date) =>
  [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

const navButton = `${buttonClass({ variant: "ghost", size: "icon" })} aria-disabled:opacity-35`;

const CLASS_NAMES = {
  month: "grid grid-cols-[auto_1fr_auto] items-center",
  month_caption: "text-center font-display text-lg font-bold",
  button_previous: navButton,
  button_next: navButton,
  month_grid: "col-span-3 mt-1 border-collapse",
  weekday: "h-9 text-xs font-semibold text-ink-soft",
  day: "p-0 text-center",
  day_button:
    "grid size-10 place-items-center rounded-full tabular-nums transition-colors enabled:hover:bg-petal-100 disabled:cursor-not-allowed sm:size-11",
  today: "[&>button]:font-bold [&>button]:text-petal-700 [&>button]:ring-1 [&>button]:ring-petal-400 [&>button]:ring-inset",
  selected: "[&>button]:bg-petal-600! [&>button]:font-bold [&>button]:text-white!",
  disabled: "[&>button]:text-ink-soft/45",
};

function Chevron({ orientation }: { orientation?: string }) {
  const Icon = orientation === "left" ? ChevronLeft : ChevronRight;
  return <Icon className="size-5" aria-hidden="true" />;
}

/** Lịch mở ra từ nút `children`. Ngày vào và ra là chuỗi YYYY-MM-DD. */
export function CalendarPopover({
  value,
  min,
  onSelect,
  children,
}: {
  value: string;
  min?: string;
  onSelect: (value: string) => void;
  children: ReactElement;
}) {
  const [open, setOpen] = useState(false);
  const selected = value ? toDate(value) : undefined;

  return (
    <Dropdown
      open={open}
      onOpenChange={setOpen}
      label="Chọn ngày"
      trigger={children}
      className="p-2.5 sm:p-3"
    >
      <DayPicker
        mode="single"
        required
        autoFocus
        navLayout="around"
        locale={vi}
        today={toDate(todayInVietnam())}
        selected={selected}
        defaultMonth={selected ?? (min ? toDate(min) : undefined)}
        startMonth={min ? toDate(min) : undefined}
        disabled={min ? { before: toDate(min) } : undefined}
        onSelect={(date) => {
          setOpen(false);
          onSelect(toIso(date));
        }}
        formatters={{
          formatCaption: (month) => `Tháng ${month.getMonth() + 1}, ${month.getFullYear()}`,
          formatWeekdayName: (weekday) => WEEKDAYS_SHORT[weekday.getDay()],
        }}
        classNames={CLASS_NAMES}
        components={{ Chevron }}
      />
    </Dropdown>
  );
}
