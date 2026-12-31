import { LayoutDashboard, LogOut, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { SHOP_NAME } from "@/lib/config";
import { logout } from "@/server/auth-actions";
import { BottomNav, type NavArea, SideNav, TopNav } from "./nav";
import { Blossom, SakuraBackground } from "./sakura";
import { sideItemClass } from "./side-item";
import { buttonClass } from "./ui/button";

/** Trang đặt bánh: menu ngang trên đầu, chuyển xuống đáy trên điện thoại. */
export function ShopShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SakuraBackground soft />
      <Header area="shop">
        <TopNav />
      </Header>
      <main className="mx-auto max-w-6xl px-4 pt-5 pb-28 md:px-6 md:pt-8 md:pb-16">{children}</main>
      <BottomNav area="shop" />
    </>
  );
}

/** Trang quản trị: thanh bên cố định, chuyển xuống đáy trên điện thoại. */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="md:flex">
      <SakuraBackground soft />
      <aside className="sticky top-0 box-content hidden h-dvh w-24 shrink-0 flex-col overflow-y-auto border-r border-line bg-white pl-[env(safe-area-inset-left)] md:flex lg:w-60">
        <Link
          href="/admin"
          aria-label={SHOP_NAME}
          className="flex items-center justify-center gap-2.5 px-4 pt-5 pb-6 lg:justify-start"
        >
          <Blossom className="size-10 shrink-0" />
          <span className="hidden font-display text-xl font-bold whitespace-nowrap text-petal-700 lg:block">
            {SHOP_NAME}
          </span>
        </Link>
        <div className="flex flex-1 flex-col justify-between gap-6 px-2 pb-4 lg:px-3">
          <SideNav />
          <Suspense fallback={null}>
            <SideAccount />
          </Suspense>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <Header area="admin" className="md:hidden" />
        <main className="mx-auto max-w-7xl px-4 pt-5 pb-28 md:px-6 md:pt-8 md:pb-12 lg:px-8">
          {children}
        </main>
      </div>
      <BottomNav area="admin" />
    </div>
  );
}

function Header({
  area,
  className,
  children,
}: {
  area: NavArea;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b border-line bg-white/95 pt-[env(safe-area-inset-top)]",
        className,
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 md:px-6 lg:gap-4">
        <Link href={area === "admin" ? "/admin" : "/"} className="flex items-center gap-2">
          <Blossom className="size-9" />
          <span className="font-display text-xl font-bold whitespace-nowrap text-petal-700">
            {SHOP_NAME}
          </span>
        </Link>
        <div className="flex-1">{children}</div>
        <Suspense fallback={null}>
          <UserMenu area={area} />
        </Suspense>
      </div>
    </header>
  );
}

async function UserMenu({ area }: { area: NavArea }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const SwitchIcon = area === "admin" ? ShoppingBag : LayoutDashboard;
  const switchLabel = area === "admin" ? "Trang đặt bánh" : "Quản trị";
  return (
    <div className="flex items-center gap-1">
      <span className="hidden max-w-40 truncate text-sm font-semibold text-ink-soft lg:block">
        {user.userName}
      </span>
      {user.role === "admin" && (
        <Link
          href={area === "admin" ? "/" : "/admin"}
          className={buttonClass({ variant: "ghost", size: "sm" })}
        >
          <SwitchIcon className="size-5" aria-hidden="true" />
          <span className="sr-only lg:not-sr-only">{switchLabel}</span>
        </Link>
      )}
      <form action={logout}>
        <button
          type="submit"
          aria-label="Đăng xuất"
          title="Đăng xuất"
          className={buttonClass({ variant: "ghost", size: "icon" })}
        >
          <LogOut className="size-5" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}

async function SideAccount() {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <div className="space-y-1 border-t border-line pt-3">
      <p className="hidden truncate px-3.5 py-1 text-sm text-ink-soft lg:block">
        Xin chào, <span className="font-semibold text-ink">{user.userName}</span>
      </p>
      <Link href="/" className={sideItemClass()}>
        <ShoppingBag className="size-5 shrink-0" aria-hidden="true" />
        Trang đặt bánh
      </Link>
      <form action={logout}>
        <button type="submit" className={sideItemClass()}>
          <LogOut className="size-5 shrink-0" aria-hidden="true" />
          Đăng xuất
        </button>
      </form>
    </div>
  );
}
