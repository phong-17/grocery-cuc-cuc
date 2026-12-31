/** Số nguyên dương đọc từ URL (mã, số trang); giá trị lạ thì trả về null. */
export function positiveInt(value: string | string[] | undefined): number | null {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 && number <= 2_147_483_647 ? number : null;
}
