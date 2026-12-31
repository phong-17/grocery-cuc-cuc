"use client";

import { useState } from "react";
import { ProfileFields } from "@/components/shop/profile-fields";
import { Button } from "@/components/ui/button";
import { FormError, PasswordField, TextField } from "@/components/ui/field";
import { useFormAction } from "@/components/ui/use-form-action";
import type { CurrentUser } from "@/lib/auth";
import { changePassword, updateProfile } from "@/server/auth-actions";

export function ProfileForm({ user }: { user: CurrentUser }) {
  const { formProps, pending, errors, message } = useFormAction(updateProfile);
  return (
    <form {...formProps} className="space-y-4">
      <TextField
        label="Tên đăng nhập"
        value={user.userName}
        readOnly
        autoComplete="username"
        hint="Tên đăng nhập không đổi được."
      />
      <ProfileFields errors={errors} values={user} />
      <FormError message={message} />
      <Button type="submit" pending={pending}>
        Lưu thông tin
      </Button>
    </form>
  );
}

export function PasswordForm() {
  // Đổi key để xoá trắng hai ô mật khẩu sau khi đổi thành công.
  const [formKey, setFormKey] = useState(0);
  const { formProps, pending, errors, message } = useFormAction(changePassword, () =>
    setFormKey((key) => key + 1),
  );
  return (
    <form key={formKey} {...formProps} className="space-y-4">
      <PasswordField
        label="Mật khẩu hiện tại"
        name="currentPassword"
        autoComplete="current-password"
        error={errors.currentPassword}
      />
      <PasswordField
        label="Mật khẩu mới"
        name="newPassword"
        autoComplete="new-password"
        hint="Tối thiểu 6 ký tự"
        error={errors.newPassword}
      />
      <FormError message={message} />
      <Button type="submit" pending={pending}>
        Đổi mật khẩu
      </Button>
    </form>
  );
}
