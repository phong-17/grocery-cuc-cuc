/** Ngày trong app luôn là chuỗi YYYY-MM-DD theo giờ Việt Nam. */
export const WEEKDAYS_SHORT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const WEEKDAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

const vnFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function todayInVietnam(now: Date = new Date()): string {
  return vnFormatter.format(now);
}

function toUtc(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

export function isIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = toUtc(value);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function addDays(iso: string, days: number): string {
  const d = toUtc(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** 08/01 */
export function formatDayMonth(iso: string): string {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
}

/** T6, 08/01 */
export function formatDayShort(iso: string): string {
  return `${WEEKDAYS_SHORT[toUtc(iso).getUTCDay()]}, ${formatDayMonth(iso)}`;
}

/** Thứ Sáu, 08/01/2027 */
export function formatDayLong(iso: string): string {
  return `${WEEKDAYS[toUtc(iso).getUTCDay()]}, ${formatDayMonth(iso)}/${iso.slice(0, 4)}`;
}
