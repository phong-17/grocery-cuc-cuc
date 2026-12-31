import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Bảng dữ liệu của trang quản trị. Cột ẩn hiện theo bề rộng của chính bảng (`@xl:`, `@4xl:`),
 * trên điện thoại phần bị ẩn được gộp vào ô đầu tiên nên không phải kéo ngang.
 */
export function DataTable({
  columns,
  children,
}: {
  columns: { label: string; className?: string; hideLabel?: boolean }[];
  children: ReactNode;
}) {
  return (
    <div className="card @container overflow-hidden">
      <table className="w-full text-left [&_td]:py-3 [&_td]:align-top @xl:[&_td]:py-2 @xl:[&_td]:align-middle [&_tr>*]:px-4 [&_tr>*:first-child]:pr-0 @xl:[&_tr>*]:px-2.5 @xl:[&_tr>*:first-child]:pr-2.5 @xl:[&_tr>*:first-child]:pl-4 @xl:[&_tr>*:last-child]:pr-4">
        <thead className="bg-petal-200/50 text-sm text-ink-soft">
          <tr>
            {columns.map(({ label, className, hideLabel }) => (
              <th
                key={label}
                scope="col"
                className={cn("py-3 font-semibold whitespace-nowrap", className)}
              >
                {hideLabel ? <span className="sr-only">{label}</span> : label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line [&>tr]:transition-colors [&>tr:hover]:bg-white/60">
          {children}
        </tbody>
      </table>
    </div>
  );
}
