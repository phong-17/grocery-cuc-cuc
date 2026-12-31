"use client";

import { ProfileFields } from "@/components/shop/profile-fields";
import { Button } from "@/components/ui/button";
import { FormError, PasswordField, TextField } from "@/components/ui/field";
import { useFormAction } from "@/components/ui/use-form-action";
import { register } from "@/server/auth-actions";

export function RegisterForm() {
  const { formProps, pending, errors, message } = useFormAction(register);
  return (
    <form {...formProps} className="space-y-4">
      <TextField
        label="Tên đăng nhập"
        name="userName"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="lananh.nguyen"
        hint="Chữ không dấu, số, dấu chấm hoặc gạch dưới. Không đổi được sau này."
        error={errors.userName}
      />
      <PasswordField
        label="Mật khẩu"
        name="password"
        autoComplete="new-password"
        hint="Tối thiểu 6 ký tự"
        error={errors.password}
      />
      <ProfileFields errors={errors} />
      <FormError message={message} />
      <Button type="submit" pending={pending} className="w-full">
        Đăng ký
      </Button>
    </form>
  );
}
