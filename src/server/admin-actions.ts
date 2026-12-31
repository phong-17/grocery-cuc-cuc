"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { orderDays, products, users } from "@/db/schema";
import { type ActionResult, type ActionState, failure, invalid, success } from "@/lib/action-state";
import { requireAdmin } from "@/lib/auth";
import { todayInVietnam } from "@/lib/dates";
import { hashPassword } from "@/lib/password";
import {
  addOrdersSchema,
  id,
  idList,
  isoDate,
  orderDaySchema,
  productSchema,
  resetPasswordSchema,
} from "@/lib/validation";
import * as service from "./order-service";

// ---------- Đợt đặt ----------

/** Không có currentDate: tạo đợt mới. Có currentDate: sửa thực đơn, ghi chú hoặc dời ngày. */
export async function saveOrderDay(_: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = orderDaySchema
    .extend({ currentDate: isoDate.optional() })
    .safeParse({ ...Object.fromEntries(formData), productIds: formData.getAll("productIds") });
  if (!parsed.success) return invalid(parsed.error);
  const { currentDate, ...day } = parsed.data;
  const today = todayInVietnam();
  const result = currentDate
    ? await service.updateOrderDay(db, { ...day, currentDate, today })
    : await service.createOrderDay(db, { ...day, today });
  refresh();
  return result;
}

export async function setOrderDayOpen(orderDate: string, isOpen: boolean): Promise<ActionResult> {
  await requireAdmin();
  const open = z.boolean().parse(isOpen);
  await db
    .update(orderDays)
    .set({ isOpen: open })
    .where(eq(orderDays.orderDate, isoDate.parse(orderDate)));
  refresh();
  return success(open ? "Đã mở nhận đơn lại" : "Đã đóng nhận đơn");
}

export async function deleteOrderDay(orderDate: string): Promise<ActionResult> {
  await requireAdmin();
  const result = await service.deleteOrderDay(db, isoDate.parse(orderDate));
  refresh();
  return result;
}

// ---------- Đơn hàng ----------

export async function addOrders(input: {
  orderDate: string;
  note: string;
  items: { productId: number; quantity: number }[];
  buyer: string;
  userId?: number;
  customerName?: string;
}): Promise<ActionResult> {
  await requireAdmin();
  const parsed = addOrdersSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { data } = parsed;
  const result = await service.addOrders(db, {
    orderDate: data.orderDate,
    note: data.note,
    items: data.items,
    buyer: data.buyer === "account" ? { userId: data.userId } : { customerName: data.customerName },
  });
  refresh();
  return result;
}

export async function changePayment(
  orderIds: number[],
  change: service.PaymentChange,
): Promise<ActionResult> {
  await requireAdmin();
  const result = await service.changePayment(db, {
    orderIds: idList.parse(orderIds),
    change: z.enum(["confirm", "reject", "unpay"]).parse(change),
  });
  refresh();
  return result;
}

export async function deleteUnpaidOrder(orderId: number): Promise<ActionResult> {
  await requireAdmin();
  const result = await service.deleteUnpaidOrder(db, id.parse(orderId));
  refresh();
  return result;
}

// ---------- Sản phẩm ----------

export async function saveProduct(_: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = productSchema
    .extend({ productId: id.optional() })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { productId, ...values } = parsed.data;
  if (productId) {
    await db.update(products).set(values).where(eq(products.id, productId));
  } else {
    await db.insert(products).values(values);
  }
  refresh();
  return success(productId ? "Đã lưu sản phẩm" : "Đã thêm sản phẩm");
}

export async function setProductActive(
  productId: number,
  isActive: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  const active = z.boolean().parse(isActive);
  await db
    .update(products)
    .set({ isActive: active })
    .where(eq(products.id, id.parse(productId)));
  refresh();
  return success(active ? "Đã bán lại" : "Đã ngừng bán");
}

// ---------- Người dùng ----------

export async function resetPassword(_: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error);
  if (parsed.data.userId === admin.id) {
    return failure("Bạn đổi mật khẩu của mình ở trang Cá nhân nhé.");
  }
  const [updated] = await db
    .update(users)
    .set({ passwordHash: await hashPassword(parsed.data.newPassword) })
    .where(eq(users.id, parsed.data.userId))
    .returning({ userName: users.userName });
  if (!updated) return failure("Không tìm thấy người dùng này.");
  return success(`Đã đặt lại mật khẩu cho ${updated.userName}`);
}
