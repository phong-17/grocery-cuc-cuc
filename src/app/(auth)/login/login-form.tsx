"use client";

import { Button } from "@/components/ui/button";
import { FormError, PasswordField, TextField } from "@/components/ui/field";
import { useFormAction } from "@/components/ui/use-form-action";
import { login } from "@/server/auth-actions";

export function LoginForm() {
  const { formProps, pending, errors, message } = useFormAction(login);
  return (
    <form {...formProps} className="space-y-4">
      <TextField
        label="Tên đăng nhập"
        name="userName"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        error={errors.userName}
      />
      <PasswordField
        label="Mật khẩu"
        name="password"
        autoComplete="current-password"
        error={errors.password}
      />
      <FormError message={message} />
      <Button type="submit" pending={pending} className="w-full">
        Đăng nhập
      </Button>
    </form>
  );
}
