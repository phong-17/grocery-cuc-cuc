"use client";

import { type FormEvent, startTransition, useActionState } from "react";
import { toast } from "sonner";
import type { ActionState } from "@/lib/action-state";

/**
 * Nối form với server action: hiện toast khi thành công, trả lỗi theo từng ô khi thất bại.
 * Gửi qua onSubmit vì React tự xoá trắng form sau mỗi lần chạy `action`, kể cả khi có lỗi.
 */
export function useFormAction(
  action: (state: ActionState, formData: FormData) => Promise<ActionState>,
  onSuccess?: () => void,
) {
  const [state, dispatch, pending] = useActionState(
    async (previous: ActionState, formData: FormData) => {
      const result = await action(previous, formData);
      if (result?.ok) {
        if (result.message) toast.success(result.message);
        onSuccess?.();
      }
      return result;
    },
    null,
  );

  return {
    pending,
    errors: state?.errors ?? {},
    message: state && !state.ok ? state.message : undefined,
    formProps: {
      action: dispatch,
      noValidate: true,
      onSubmit: (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => dispatch(formData));
      },
    },
  };
}
