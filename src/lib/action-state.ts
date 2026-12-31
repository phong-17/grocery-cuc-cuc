import type { z } from "zod";

export type ActionState = {
  ok: boolean;
  message?: string;
  errors?: Record<string, string>;
} | null;

export type ActionResult = NonNullable<ActionState>;

export function success(message?: string): ActionResult {
  return { ok: true, message };
}

export function failure(message: string): ActionResult {
  return { ok: false, message };
}

export function invalid(error: z.ZodError): ActionResult {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return { ok: false, errors, message: errors.form };
}
