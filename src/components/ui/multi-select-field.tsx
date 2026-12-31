"use client";

import { ChevronDown, Search } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { Dropdown } from "./dropdown";
import { FieldFrame, type FieldProps, describedBy } from "./field";

/** Bỏ dấu để gõ "banh" vẫn tìm ra "Bánh". */
const plain = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();

/** Từ số lượng này trở lên mới cần ô tìm. */
const SEARCH_FROM = 8;

/** Ô chọn nhiều mục. Mỗi mục đã chọn gửi lên form một giá trị `name`. */
export function MultiSelectField({
  name,
  options,
  value,
  onChange,
  placeholder,
  emptyText,
  ...field
}: FieldProps & {
  name: string;
  options: { value: number; label: string }[];
  value: number[];
  onChange: (value: number[]) => void;
  placeholder: string;
  emptyText: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const chosen = options.filter((option) => value.includes(option.value));
  const visible = options.filter((option) => plain(option.label).includes(plain(query.trim())));
  const allChosen = chosen.length === options.length;
  const names = chosen.map((option) => option.label).join(", ");

  return (
    <FieldFrame id={id} {...field}>
      {chosen.map((option) => (
        <input key={option.value} type="hidden" name={name} value={option.value} />
      ))}
      <Dropdown
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          setQuery("");
        }}
        label={field.label}
        className="flex max-h-[min(22rem,var(--radix-popover-content-available-height))] w-(--radix-popover-trigger-width) flex-col overflow-hidden"
        trigger={
          <button
            id={id}
            type="button"
            aria-label={`${field.label}: ${names || placeholder}`}
            className="input flex items-center justify-between gap-3 text-left"
            {...describedBy(id, field)}
          >
            <span className={cn("truncate", !names && "text-ink-soft")}>
              {names || placeholder}
            </span>
            <span className="flex shrink-0 items-center gap-2">
              {chosen.length > 0 && (
                <span className="rounded-full bg-petal-200 px-2.5 py-0.5 text-sm font-semibold text-petal-700">
                  {chosen.length}
                </span>
              )}
              <ChevronDown className="size-5 text-petal-600" aria-hidden="true" />
            </span>
          </button>
        }
      >
        {options.length === 0 ? (
          <p className="p-4 text-ink-soft">{emptyText}</p>
        ) : (
          <>
            <div className="shrink-0 space-y-1 border-b border-line p-2">
              {options.length >= SEARCH_FROM && (
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-soft"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Tìm món"
                    aria-label="Tìm món"
                    className="input pl-11"
                  />
                </div>
              )}
              <button
                type="button"
                onClick={() => onChange(allChosen ? [] : options.map((option) => option.value))}
                className="min-h-10 w-full rounded-xl px-3.5 text-left text-sm font-semibold text-petal-700 hover:bg-petal-100"
              >
                {allChosen ? "Bỏ chọn tất cả" : "Chọn tất cả"}
              </button>
            </div>
            <ul className="min-h-0 overflow-y-auto p-2">
              {visible.map((option) => (
                <li key={option.value}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2 hover:bg-petal-100 has-checked:font-semibold has-checked:text-petal-700">
                    <input
                      type="checkbox"
                      checked={value.includes(option.value)}
                      onChange={(event) =>
                        onChange(
                          event.target.checked
                            ? [...value, option.value]
                            : value.filter((item) => item !== option.value),
                        )
                      }
                      className="size-5 shrink-0 accent-petal-600"
                    />
                    <span className="min-w-0 break-words">{option.label}</span>
                  </label>
                </li>
              ))}
              {visible.length === 0 && (
                <li className="px-3.5 py-3 text-ink-soft">Không có món nào khớp</li>
              )}
            </ul>
          </>
        )}
      </Dropdown>
    </FieldFrame>
  );
}
