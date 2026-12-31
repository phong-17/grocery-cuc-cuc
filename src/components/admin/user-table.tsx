"use client";

import { KeyRound, ReceiptText, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { formatMoney, formatNumber } from "@/lib/format";
import { resetPassword } from "@/server/admin-actions";
import { Button, buttonClass } from "../ui/button";
import { DataTable } from "../ui/data-table";
import { FormError, PasswordField } from "../ui/field";
import { Modal } from "../ui/modal";
import { EmptyState } from "../ui/page";
import { useFormAction } from "../ui/use-form-action";

type UserRow = {
  id: number;
  userName: string;
  role: "user" | "admin";
  birthYear: number | null;
  phone: string | null;
  note: string | null;
  quantity: number;
  amount: number;
  unpaid: number;
};

export function UserTable({ users, currentUserId }: { users: UserRow[]; currentUserId: number }) {
  const [query, setQuery] = useState("");
  const [resetting, setResetting] = useState<UserRow | null>(null);

  const keyword = query.trim().toLowerCase();
  const visible = users.filter((user) =>
    [user.userName, user.phone, user.note].some((text) => text?.toLowerCase().includes(keyword)),
  );

  const resetHandler = (user: UserRow) =>
    user.id === currentUserId ? undefined : () => setResetting(user);

  return (
    <>
      <div className="relative mb-4 max-w-md">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-soft"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm theo tên, số điện thoại, ghi chú"
          aria-label="Tìm người dùng"
          className="input pl-11"
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState title="Không tìm thấy ai">Thử từ khoá khác nhé.</EmptyState>
      ) : (
        <DataTable
          columns={[
            { label: "Tên đăng nhập" },
            { label: "Số điện thoại", className: "hidden @4xl:table-cell" },
            { label: "Năm sinh", className: "hidden @4xl:table-cell" },
            { label: "Ghi chú", className: "hidden @4xl:table-cell" },
            { label: "Số món", className: "hidden text-right @xl:table-cell" },
            { label: "Tổng tiền", className: "hidden text-right @xl:table-cell" },
            { label: "Còn nợ", className: "text-right" },
            { label: "Thao tác", className: "hidden @xl:table-cell", hideLabel: true },
          ]}
        >
          {visible.map((user) => (
            <tr key={user.id}>
              <td>
                <p className="font-semibold break-all @4xl:break-normal">
                  {user.userName}
                  {user.role === "admin" && (
                    <span className="ml-2 inline-block rounded-full bg-petal-200 px-2.5 py-0.5 text-xs text-petal-700">
                      Admin
                    </span>
                  )}
                </p>
                <div className="text-sm text-ink-soft @4xl:hidden">
                  <p className="flex flex-wrap gap-x-3">
                    {user.phone && <PhoneLink phone={user.phone} />}
                    {user.birthYear && <span>Sinh năm {user.birthYear}</span>}
                  </p>
                  {user.note && <p className="break-words">{user.note}</p>}
                  <p className="@xl:hidden">
                    {formatNumber(user.quantity)} món, {formatMoney(user.amount)}
                  </p>
                </div>
              </td>
              <td className="hidden whitespace-nowrap @4xl:table-cell">
                {user.phone && <PhoneLink phone={user.phone} />}
              </td>
              <td className="hidden tabular-nums @4xl:table-cell">{user.birthYear}</td>
              <td className="hidden text-sm text-ink-soft @4xl:table-cell">{user.note}</td>
              <td className="hidden text-right tabular-nums @xl:table-cell">
                {formatNumber(user.quantity)}
              </td>
              <td className="hidden text-right whitespace-nowrap tabular-nums @xl:table-cell">
                {formatMoney(user.amount)}
              </td>
              <td
                className={cn(
                  "text-right font-semibold whitespace-nowrap tabular-nums",
                  user.unpaid > 0 ? "text-rose" : "text-ink-soft",
                )}
              >
                {formatMoney(user.unpaid)}
                <div className="-mr-3 flex justify-end @xl:hidden">
                  <UserActions user={user} onReset={resetHandler(user)} />
                </div>
              </td>
              <td className="hidden @xl:table-cell">
                <div className="flex justify-end">
                  <UserActions user={user} onReset={resetHandler(user)} />
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      )}

      <Modal
        open={resetting !== null}
        onClose={() => setResetting(null)}
        title="Đặt lại mật khẩu"
      >
        {resetting && (
          <ResetForm key={resetting.id} user={resetting} onDone={() => setResetting(null)} />
        )}
      </Modal>
    </>
  );
}

function PhoneLink({ phone }: { phone: string }) {
  return (
    <a href={`tel:${phone}`} className="tabular-nums underline-offset-4 hover:underline">
      {phone}
    </a>
  );
}

function UserActions({ user, onReset }: { user: UserRow; onReset?: () => void }) {
  const icon = buttonClass({ variant: "ghost", size: "icon" });
  return (
    <>
      <Link
        href={`/admin/orders?user=${user.id}&date=all`}
        aria-label={`Xem đơn của ${user.userName}`}
        title="Xem đơn"
        className={icon}
      >
        <ReceiptText className="size-5" aria-hidden="true" />
      </Link>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          aria-label={`Đặt lại mật khẩu của ${user.userName}`}
          title="Đặt lại mật khẩu"
          className={icon}
        >
          <KeyRound className="size-5" aria-hidden="true" />
        </button>
      )}
    </>
  );
}

function ResetForm({ user, onDone }: { user: UserRow; onDone: () => void }) {
  const { formProps, pending, errors, message } = useFormAction(resetPassword, onDone);
  return (
    <form {...formProps} className="space-y-4">
      <input type="hidden" name="userId" value={user.id} />
      <PasswordField
        label={`Mật khẩu mới cho ${user.userName}`}
        name="newPassword"
        autoComplete="off"
        hint="Tối thiểu 6 ký tự. Gửi mật khẩu này cho bạn ấy rồi nhắc đổi lại ở trang Cá nhân."
        error={errors.newPassword}
      />
      <FormError message={message} />
      <Button type="submit" pending={pending} className="w-full">
        Đặt lại mật khẩu
      </Button>
    </form>
  );
}
