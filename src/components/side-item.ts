import { cn } from "@/lib/cn";

/** Một dòng ở thanh bên: chữ nằm dưới icon trên iPad dọc, nằm cạnh icon trên màn hình rộng. */
export function sideItemClass(active = false) {
  return cn(
    "flex w-full flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-center text-xs font-semibold transition-colors",
    "lg:min-h-12 lg:flex-row lg:gap-3 lg:px-3.5 lg:text-left lg:text-base",
    active ? "bg-petal-200 text-petal-700" : "text-ink-soft hover:bg-petal-100 hover:text-ink",
  );
}
