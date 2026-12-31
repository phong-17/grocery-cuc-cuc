"use server";

import { refresh } from "next/cache";
import { db } from "@/db";
import { type ActionResult, type ActionState, failure, invalid } from "@/lib/action-state";
import { requireUser } from "@/lib/auth";
import { todayInVietnam } from "@/lib/dates";
import { id, placeOrderSchema, reportPaymentSchema, updateOrderSchema } from "@/lib/validation";
import * as service from "./order-service";
import { tooMany } from "./rate-limit";

export async function placeOrders(input: {
  orderDate: string;
  note: string;
  items: { productId: number; quantity: number }[];
}): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = placeOrderSchema.safeParse(input);
  if (!parsed.success) return failure(parsed.error.issues[0].message);
  const limited = await tooMany(db, `order:${user.id}`, { max: 20, minutes: 10 });
  if (limited) return limited;
  const result = await service.placeOrders(db, {
    ...parsed.data,
    userId: user.id,
    today: todayInVietnam(),
  });
  refresh();
  return result;
}

export async function updateOrder(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const parsed = updateOrderSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error);
  const result = await service.updateOwnOrder(db, {
    ...parsed.data,
    userId: user.id,
    today: todayInVietnam(),
  });
  refresh();
  return result;
}

export async function deleteOrder(orderId: number): Promise<ActionResult> {
  const user = await requireUser();
  const result = await service.deleteOwnOrder(db, {
    orderId: id.parse(orderId),
    userId: user.id,
    today: todayInVietnam(),
  });
  refresh();
  return result;
}

export async function reportPayment(input: {
  orderIds: number[];
  expectedTotal: number;
}): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = reportPaymentSchema.safeParse(input);
  if (!parsed.success) return failure("Dữ liệu không hợp lệ. Bạn tải lại trang nhé.");
  const result = await service.reportPayment(db, { ...parsed.data, userId: user.id });
  refresh();
  return result;
}
