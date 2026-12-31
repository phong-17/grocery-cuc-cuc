import type { ReactNode } from "react";
import { Blossom } from "../sakura";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 md:mb-7">
      <div>
        <h1 className="text-3xl leading-tight font-bold md:text-4xl">{title}</h1>
        {description && <p className="mt-1 text-ink-soft">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-10 text-center">
      <Blossom className="mb-3 size-14 opacity-80" />
      <p className="font-display text-xl font-bold">{title}</p>
      {children && <p className="mt-1 max-w-sm text-ink-soft">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Đang tải" className="animate-pulse space-y-5">
      <div className="h-10 w-56 rounded-full bg-petal-200" />
      <div className="h-12 w-full max-w-md rounded-full bg-petal-100" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card h-44" />
        <div className="card h-44" />
      </div>
      <div className="card h-56" />
    </div>
  );
}
