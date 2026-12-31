"use client";

import { CalendarPlus, ChartColumn, Croissant, ReceiptText, ShoppingBag, UserRound, UsersRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { sideItemClass } from "./side-item";

const LINKS = {
  shop: [
    { href: "/", label: "Đặt bánh", icon: ShoppingBag },
    { href: "/profile", label: "Cá nhân", icon: UserRound },
  ],
  admin: [
    { href: "/admin", label: "Tổng quan", icon: ChartColumn },
    { href: "/admin/days", label: "Tạo ngày đặt hàng", short: "Ngày đặt", icon: CalendarPlus },
    { href: "/admin/orders", label: "Đơn hàng", icon: ReceiptText },
    { href: "/admin/products", label: "Sản phẩm", icon: Croissant },
    { href: "/admin/users", label: "Người dùng", icon: UsersRound },
  ],
};

export type NavArea = keyof typeof LINKS;

/** Menu trong thanh bên của trang quản trị. */
export function SideNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Điều hướng chính">
      <ul className="space-y-1">
        {LINKS.admin.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={sideItemClass(pathname === href)}
            >
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Menu ngang trên đầu trang đặt bánh. */
export function TopNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Điều hướng chính" className="hidden gap-1 md:flex">
      {LINKS.shop.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center rounded-full px-3 font-semibold whitespace-nowrap transition-colors lg:px-4",
            pathname === href
              ? "bg-petal-200 text-petal-700"
              : "text-ink-soft hover:bg-petal-100 hover:text-ink",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

/** Menu dưới đáy màn hình điện thoại. */
export function BottomNav({ area }: { area: NavArea }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex">
        {LINKS[area].map(({ href, icon: Icon, ...link }) => (
          <li key={href} className="flex-1">
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={cn(
                "flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold",
                pathname === href ? "text-petal-700" : "text-ink-soft",
              )}
            >
              <span
                className={cn(
                  "grid h-8 w-14 place-items-center rounded-full transition-colors",
                  pathname === href && "bg-petal-200",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              {"short" in link ? link.short : link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
