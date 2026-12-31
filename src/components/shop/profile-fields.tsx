"use client";

import { TextAreaField, TextField } from "../ui/field";

/** Các ô thông tin cá nhân, dùng chung cho Đăng ký và Cá nhân. */
export function ProfileFields({
  errors,
  values,
}: {
  errors: Record<string, string>;
  values?: { phone: string | null; birthYear: number | null; note: string | null };
}) {
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-4">
        <TextField
          label="Số điện thoại"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="0912345678"
          optional
          defaultValue={values?.phone ?? ""}
          error={errors.phone}
        />
        <TextField
          label="Năm sinh"
          name="birthYear"
          inputMode="numeric"
          maxLength={4}
          autoComplete="bday-year"
          placeholder="1998"
          optional
          defaultValue={values?.birthYear ?? ""}
          error={errors.birthYear}
        />
      </div>
      <TextAreaField
        label="Ghi chú"
        name="note"
        placeholder="Phòng ban, dị ứng, sở thích..."
        optional
        defaultValue={values?.note ?? ""}
        error={errors.note}
      />
    </>
  );
}
