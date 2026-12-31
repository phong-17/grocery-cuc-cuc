import { addDays, formatDayMonth } from "./dates";

export type PaymentStatus = "unpaid" | "pending" | "paid";

export function paymentStatus(order: {
  payment: boolean;
  paymentReportedAt: Date | null;
}): PaymentStatus {
  if (order.payment) return "paid";
  return order.paymentReportedAt ? "pending" : "unpaid";
}

/** User được đặt và sửa đến hết ngày hôm trước của đợt, khi admin còn mở đợt. */
export function isDayEditable(
  day: { orderDate: string; isOpen: boolean } | null | undefined,
  today: string,
): boolean {
  return !!day && day.isOpen && today < day.orderDate;
}

const GUEST_PREFIX = "guest:";

/** Giá trị ô lọc Người đặt cho người không có tài khoản. */
export const guestFilter = (name: string) => GUEST_PREFIX + name;

export function parseGuestFilter(value: unknown): string | null {
  return typeof value === "string" && value.startsWith(GUEST_PREFIX)
    ? value.slice(GUEST_PREFIX.length)
    : null;
}

export function lastEditDay(orderDate: string): string {
  return addDays(orderDate, -1);
}

/** Nội dung chuyển khoản, chỉ gồm chữ và số vì ngân hàng hay bỏ ký tự đặc biệt. */
export function transferContent(userName: string, orderDate: string): string {
  return `${userName.replace(/[^a-z0-9]/gi, "")} banh ${formatDayMonth(orderDate).replace("/", "")}`;
}
