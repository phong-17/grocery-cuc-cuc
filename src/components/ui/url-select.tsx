"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { cn } from "@/lib/cn";
import { SelectField, type SelectOption } from "./select-box";

/** Radix không nhận giá trị rỗng cho một lựa chọn. */
const ALL = "all";

/** Ô lọc ghi giá trị lên URL; đổi bộ lọc thì quay về trang 1. */
export function UrlSelect({
  name,
  label,
  allLabel,
  defaultValue,
  options,
}: {
  name: string;
  label: string;
  /** Bỏ trống thì không có lựa chọn "tất cả". */
  allLabel?: string;
  /** Giá trị được chọn khi URL chưa ghi gì. */
  defaultValue?: string;
  options: SelectOption[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [value, setValue] = useOptimistic(searchParams.get(name) || defaultValue || ALL);

  return (
    <div className="min-w-0">
      <SelectField
        label={label}
        value={value}
        placeholder={allLabel ?? "Chọn"}
        options={allLabel ? [{ value: ALL, label: allLabel }, ...options] : options}
        aria-busy={pending}
        className={cn(pending && "opacity-60")}
        onChange={(next) => {
          const params = new URLSearchParams(searchParams);
          if (next === ALL) params.delete(name);
          else params.set(name, next);
          params.delete("page");
          startTransition(() => {
            setValue(next);
            router.replace(`${pathname}?${params}`, { scroll: false });
          });
        }}
      />
    </div>
  );
}
