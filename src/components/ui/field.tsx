"use client";

import { CircleAlert, Eye, EyeOff } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useState } from "react";
import { cn } from "@/lib/cn";

export type FieldProps = { label: string; hint?: string; error?: string; optional?: boolean };

export function FieldFrame({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {optional && <span className="font-normal text-ink-soft"> (tuỳ chọn)</span>}
      </label>
      {children}
      {(error || hint) && (
        <p
          id={`${id}-note`}
          className={cn("mt-1.5 text-sm", error ? "font-medium text-rose" : "text-ink-soft")}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export function describedBy(id: string, { error, hint }: FieldProps) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error || hint ? `${id}-note` : undefined,
  } as const;
}

export function TextField({
  label,
  hint,
  error,
  optional,
  className,
  ...props
}: FieldProps & ComponentProps<"input">) {
  const id = useId();
  const field = { label, hint, error, optional };
  return (
    <FieldFrame id={id} {...field}>
      <input id={id} className={cn("input", className)} {...describedBy(id, field)} {...props} />
    </FieldFrame>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  optional,
  ...props
}: FieldProps & ComponentProps<"textarea">) {
  const id = useId();
  const field = { label, hint, error, optional };
  return (
    <FieldFrame id={id} {...field}>
      <textarea id={id} rows={2} className="input" {...describedBy(id, field)} {...props} />
    </FieldFrame>
  );
}

export function PasswordField({
  label,
  hint,
  error,
  ...props
}: Omit<FieldProps, "optional"> & ComponentProps<"input">) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          className="input pr-12"
          {...describedBy(id, { label, hint, error })}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-xl text-ink-soft"
        >
          <Icon className="size-5" aria-hidden="true" />
        </button>
      </div>
    </FieldFrame>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-xl bg-rose-soft px-3.5 py-2.5 text-sm font-medium text-rose"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}
