import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { buttonClass } from "./button";

export function Pagination({
  page,
  pageCount,
  hrefFor,
}: {
  page: number;
  pageCount: number;
  hrefFor: (page: number) => string;
}) {
  if (pageCount <= 1) return null;
  const arrow = buttonClass({ variant: "secondary", size: "icon" });
  return (
    <nav aria-label="Phân trang" className="mt-4 flex items-center justify-center gap-3">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} aria-label="Trang trước" className={arrow}>
          <ChevronLeft className="size-5" aria-hidden="true" />
        </Link>
      )}
      <span className="text-ink-soft">
        Trang {page} / {pageCount}
      </span>
      {page < pageCount && (
        <Link href={hrefFor(page + 1)} aria-label="Trang sau" className={arrow}>
          <ChevronRight className="size-5" aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
