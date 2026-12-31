import { z } from "zod";
import { isIsoDate } from "./dates";
import { MAX_QUANTITY } from "./config";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Tối đa ${max} ký tự`)
    .transform((v) => (v === "" ? null : v));

const userName = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Tối thiểu 3 ký tự")
  .max(30, "Tối đa 30 ký tự")
  .regex(/^[a-z0-9._]+$/, "Chỉ dùng chữ không dấu, số, dấu chấm và gạch dưới");

const password = z.string().min(6, "Tối thiểu 6 ký tự").max(100, "Tối đa 100 ký tự");

const phone = z
  .string()
  .transform((v) => v.replace(/[\s.-]/g, ""))
  .pipe(z.string().regex(/^((0|\+84)\d{9})?$/, "Số điện thoại gồm 10 số, ví dụ 0912345678"))
  .transform((v) => v || null);

const birthYear = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : Number(v)))
  .pipe(
    z
      .number("Năm sinh không hợp lệ")
      .int("Năm sinh không hợp lệ")
      .min(1940, "Năm sinh không hợp lệ")
      .max(2020, "Năm sinh không hợp lệ")
      .nullable(),
  );

export const isoDate = z.string().refine(isIsoDate, "Ngày không hợp lệ");
export const id = z.coerce.number().int().positive().max(2_147_483_647); // cỡ integer của Postgres
export const idList = z.array(id).min(1).max(500);
export const quantity = z.coerce
  .number("Số lượng không hợp lệ")
  .int("Số lượng không hợp lệ")
  .min(1, "Tối thiểu 1")
  .max(MAX_QUANTITY, `Tối đa ${MAX_QUANTITY}`);

export const loginSchema = z.object({
  userName: z.string().trim().toLowerCase().min(1, "Nhập tên đăng nhập").max(100),
  password: z.string().min(1, "Nhập mật khẩu").max(100),
});

export const profileSchema = z.object({ birthYear, phone, note: optionalText(300) });

export const registerSchema = profileSchema.extend({ userName, password });

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Nhập mật khẩu hiện tại").max(100),
  newPassword: password,
});

export const resetPasswordSchema = z.object({ userId: id, newPassword: password });

export const productSchema = z.object({
  name: z.string().trim().min(1, "Nhập tên sản phẩm").max(80, "Tối đa 80 ký tự"),
  price: z
    .string()
    .transform((v) => v.replace(/vnđ|vnd|đ|[\s.,]/gi, ""))
    .pipe(z.string().regex(/^\d{1,8}$/, "Giá không hợp lệ, ví dụ 25000"))
    .transform(Number),
  note: optionalText(200),
});

export const orderDaySchema = z.object({
  orderDate: z.string().refine(isIsoDate, "Bạn chưa chọn ngày"),
  productIds: z.array(id).min(1, "Chọn ít nhất một món").max(500),
  note: optionalText(200),
});

export const placeOrderSchema = z.object({
  orderDate: isoDate,
  /** Ghi chú chung cho cả lần đặt (admin đặt hộ). User đặt thì ghi chú theo từng món. */
  note: optionalText(200).optional(),
  items: z
    .array(z.object({ productId: id, quantity, note: optionalText(200).optional() }))
    .min(1, "Chọn ít nhất một món")
    .max(50),
});

/** Đơn admin đặt hộ: người có tài khoản hoặc chỉ ghi tên. */
export const addOrdersSchema = z.discriminatedUnion("buyer", [
  placeOrderSchema.extend({
    buyer: z.literal("account"),
    userId: z.number().int().max(2_147_483_647).positive("Chọn tài khoản"),
  }),
  placeOrderSchema.extend({
    buyer: z.literal("guest"),
    customerName: z
      .string()
      .transform((v) => v.normalize("NFC").replace(/\s+/g, " ").trim())
      .pipe(z.string().min(1, "Nhập tên người đặt").max(60, "Tối đa 60 ký tự")),
  }),
]);

export const updateOrderSchema = z.object({ orderId: id, quantity, note: optionalText(200) });

export const reportPaymentSchema = z.object({
  orderIds: idList,
  expectedTotal: z.number().int().nonnegative(),
});
