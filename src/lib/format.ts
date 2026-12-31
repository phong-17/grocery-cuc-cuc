const numberFormatter = new Intl.NumberFormat("vi-VN");

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatMoney(value: number): string {
  // Khoảng trắng không ngắt để VNĐ không bị rớt xuống dòng.
  return `${numberFormatter.format(value)}\u00a0VNĐ`;
}
