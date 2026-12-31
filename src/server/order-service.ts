import { and, asc, eq, exists, gt, inArray, isNull, sql } from "drizzle-orm";
import { orderDayProducts, orderDays, orders, products, users } from "@/db/schema";
import type { Database } from "@/db/types";
import { type ActionResult, failure, success } from "@/lib/action-state";
import { formatDayMonth } from "@/lib/dates";
import { isDayEditable } from "@/lib/orders";

/** Mã lỗi Postgres (23505 trùng khoá, 23503 vướng khoá ngoại), kể cả khi Drizzle bọc lại. */
export function pgErrorCode(error: unknown): string | undefined {
  for (let e = error; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    const code = (e as { code?: unknown }).code;
    if (typeof code === "string") return code;
  }
  return undefined;
}

// ---------- User ----------

type OrderLines = {
  orderDate: string;
  note?: string | null;
  items: { productId: number; quantity: number; note?: string | null }[];
};

/** Ghi các món vào đợt; trả về false nếu có món không bán trong đợt này. */
async function insertOrders(
  tx: Database,
  buyer: { userId: number } | { customerName: string },
  input: OrderLines,
): Promise<boolean> {
  const lines = new Map<number, { quantity: number; note: string | null }>();
  for (const item of input.items) {
    const line = lines.get(item.productId);
    lines.set(item.productId, {
      quantity: (line?.quantity ?? 0) + item.quantity,
      note: line?.note ?? item.note ?? input.note ?? null,
    });
  }
  const available = await tx
    .select({ id: products.id, price: products.price })
    .from(products)
    .innerJoin(
      orderDayProducts,
      and(
        eq(orderDayProducts.productId, products.id),
        eq(orderDayProducts.orderDate, input.orderDate),
      ),
    )
    .where(and(inArray(products.id, [...lines.keys()]), eq(products.isActive, true)));
  if (available.length !== lines.size) return false;

  await tx.insert(orders).values(
    available.map((product) => ({
      ...buyer,
      productId: product.id,
      orderDate: input.orderDate,
      quantity: lines.get(product.id)!.quantity,
      unitPrice: product.price,
      note: lines.get(product.id)!.note,
    })),
  );
  return true;
}

const NOT_ON_MENU = "Có món không còn bán cho ngày này. Bạn tải lại trang rồi chọn lại nhé.";

export async function placeOrders(
  db: Database,
  input: OrderLines & { userId: number; today: string },
): Promise<ActionResult> {
  return db.transaction(async (tx) => {
    // Khoá dòng đợt đặt để admin không đóng hay dời ngày giữa chừng.
    const [day] = await tx
      .select()
      .from(orderDays)
      .where(eq(orderDays.orderDate, input.orderDate))
      .for("share");
    if (!isDayEditable(day, input.today)) {
      return failure(`Ngày ${formatDayMonth(input.orderDate)} không còn nhận đơn.`);
    }

    if (!(await insertOrders(tx, { userId: input.userId }, input))) return failure(NOT_ON_MENU);
    return success(`Đã đặt cho ngày ${formatDayMonth(input.orderDate)}`);
  });
}

/** Đơn của chính user, chưa thanh toán, đợt còn mở và chưa tới ngày. */
function editableBy(db: Database, userId: number, orderId: number, today: string) {
  return and(
    eq(orders.id, orderId),
    eq(orders.userId, userId),
    eq(orders.payment, false),
    isNull(orders.paymentReportedAt),
    gt(orders.orderDate, today),
    exists(
      db
        .select({ one: sql`1` })
        .from(orderDays)
        .where(and(eq(orderDays.orderDate, orders.orderDate), eq(orderDays.isOpen, true))),
    ),
  );
}

const LOCKED = "Đơn này không sửa được nữa (đã thanh toán hoặc đã hết hạn sửa).";

export async function updateOwnOrder(
  db: Database,
  input: { userId: number; today: string; orderId: number; quantity: number; note: string | null },
): Promise<ActionResult> {
  const updated = await db
    .update(orders)
    .set({ quantity: input.quantity, note: input.note })
    .where(editableBy(db, input.userId, input.orderId, input.today))
    .returning({ id: orders.id });
  return updated.length ? success("Đã cập nhật đơn") : failure(LOCKED);
}

export async function deleteOwnOrder(
  db: Database,
  input: { userId: number; today: string; orderId: number },
): Promise<ActionResult> {
  const deleted = await db
    .delete(orders)
    .where(editableBy(db, input.userId, input.orderId, input.today))
    .returning({ id: orders.id });
  return deleted.length ? success("Đã huỷ món") : failure(LOCKED);
}

/** User báo đã chuyển khoản. Không giới hạn ngày: đợt cũ còn nợ vẫn trả được. */
export async function reportPayment(
  db: Database,
  input: { userId: number; orderIds: number[]; expectedTotal: number },
): Promise<ActionResult> {
  const ids = [...new Set(input.orderIds)];
  return db.transaction(async (tx) => {
    const rows = await tx
      .select({ id: orders.id, quantity: orders.quantity, unitPrice: orders.unitPrice })
      .from(orders)
      .where(
        and(
          inArray(orders.id, ids),
          eq(orders.userId, input.userId),
          eq(orders.payment, false),
          isNull(orders.paymentReportedAt),
        ),
      )
      .orderBy(asc(orders.id))
      .for("update");
    const total = rows.reduce((sum, row) => sum + row.quantity * row.unitPrice, 0);
    // Số tiền trên QR phải khớp với đơn hiện tại, phòng khi đơn vừa đổi ở thiết bị khác.
    if (rows.length !== ids.length || total !== input.expectedTotal) {
      return failure("Đơn vừa có thay đổi. Bạn tải lại trang để xem đúng số tiền nhé.");
    }
    await tx
      .update(orders)
      .set({ paymentReportedAt: new Date() })
      .where(inArray(orders.id, ids));
    return success("Đã báo chuyển khoản, chờ admin xác nhận");
  });
}

// ---------- Admin ----------

/** Admin đặt hộ: không bị giới hạn hạn chót hay đợt đã đóng, nhưng vẫn theo thực đơn của đợt. */
export async function addOrders(
  db: Database,
  input: OrderLines & { buyer: { userId: number } | { customerName: string } },
): Promise<ActionResult> {
  return db.transaction(async (tx) => {
    const [day] = await tx
      .select({ orderDate: orderDays.orderDate })
      .from(orderDays)
      .where(eq(orderDays.orderDate, input.orderDate))
      .for("share");
    if (!day) return failure("Không tìm thấy ngày đặt hàng này.");

    let { buyer } = input;
    if ("userId" in buyer) {
      const found = await tx.select({ id: users.id }).from(users).where(eq(users.id, buyer.userId));
      if (!found.length) return failure("Không tìm thấy tài khoản này.");
    } else {
      // Cùng một người mà gõ hoa thường khác nhau thì dùng lại cách viết cũ để khỏi tách làm hai.
      const [known] = await tx
        .select({ name: orders.customerName })
        .from(orders)
        .where(sql`lower(${orders.customerName}) = lower(${buyer.customerName})`)
        .limit(1);
      if (known?.name) buyer = { customerName: known.name };
    }

    if (!(await insertOrders(tx, buyer, input))) return failure(NOT_ON_MENU);
    const name = "customerName" in buyer ? ` cho ${buyer.customerName}` : "";
    return success(`Đã thêm đơn${name}, ngày ${formatDayMonth(input.orderDate)}`);
  });
}

type OrderDayInput = {
  today: string;
  orderDate: string;
  note: string | null;
  /** Các món bán trong đợt, ít nhất một món. */
  productIds: number[];
};

const menuRows = ({ orderDate, productIds }: OrderDayInput) =>
  [...new Set(productIds)].map((productId) => ({ orderDate, productId }));

export async function createOrderDay(db: Database, input: OrderDayInput): Promise<ActionResult> {
  if (input.orderDate <= input.today) return failure("Chọn từ ngày mai trở đi.");
  return db.transaction(async (tx) => {
    const created = await tx
      .insert(orderDays)
      .values({ orderDate: input.orderDate, note: input.note })
      .onConflictDoNothing()
      .returning({ orderDate: orderDays.orderDate });
    if (!created.length) {
      return failure(`Ngày ${formatDayMonth(input.orderDate)} đã được tạo rồi.`);
    }
    await tx.insert(orderDayProducts).values(menuRows(input));
    return success(`Đã mở đặt cho ngày ${formatDayMonth(input.orderDate)}`);
  });
}

/** Bỏ một món khỏi thực đơn không ảnh hưởng các đơn đã đặt món đó. */
export async function updateOrderDay(
  db: Database,
  input: OrderDayInput & { currentDate: string },
): Promise<ActionResult> {
  const moved = input.orderDate !== input.currentDate;
  if (moved && input.orderDate <= input.today) return failure("Chọn từ ngày mai trở đi.");
  try {
    const found = await db.transaction(async (tx) => {
      const updated = await tx
        .update(orderDays)
        .set({ orderDate: input.orderDate, note: input.note })
        .where(eq(orderDays.orderDate, input.currentDate))
        .returning({ orderDate: orderDays.orderDate });
      if (!updated.length) return false;
      await tx.delete(orderDayProducts).where(eq(orderDayProducts.orderDate, input.orderDate));
      await tx.insert(orderDayProducts).values(menuRows(input));
      return true;
    });
    if (!found) return failure("Không tìm thấy ngày đặt hàng này.");
  } catch (error) {
    if (pgErrorCode(error) === "23505") {
      return failure(`Ngày ${formatDayMonth(input.orderDate)} đã được tạo rồi.`);
    }
    throw error;
  }
  return success(
    moved ? `Đã dời sang ngày ${formatDayMonth(input.orderDate)}` : "Đã lưu ngày đặt hàng",
  );
}

export async function deleteOrderDay(db: Database, orderDate: string): Promise<ActionResult> {
  try {
    await db.delete(orderDays).where(eq(orderDays.orderDate, orderDate));
  } catch (error) {
    // 23001 / 23503: còn đơn tham chiếu tới ngày này.
    if (["23001", "23503"].includes(pgErrorCode(error) ?? "")) {
      return failure("Ngày này đã có đơn nên không xoá được. Bạn đóng nhận đơn thay vì xoá nhé.");
    }
    throw error;
  }
  return success("Đã xoá ngày đặt hàng");
}

export type PaymentChange = "confirm" | "reject" | "unpay";

export async function changePayment(
  db: Database,
  input: { orderIds: number[]; change: PaymentChange },
): Promise<ActionResult> {
  const values = {
    confirm: { payment: true },
    reject: { paymentReportedAt: null },
    unpay: { payment: false, paymentReportedAt: null },
  }[input.change];
  const changed = await db
    .update(orders)
    .set(values)
    .where(
      and(inArray(orders.id, input.orderIds), eq(orders.payment, input.change === "unpay")),
    )
    .returning({ id: orders.id });
  if (!changed.length) return failure("Đơn vừa có thay đổi. Bạn tải lại trang nhé.");
  return success(
    {
      confirm: "Đã xác nhận thanh toán",
      reject: "Đã chuyển về chưa thanh toán",
      unpay: "Đã chuyển về chưa thanh toán",
    }[input.change],
  );
}

export async function deleteUnpaidOrder(db: Database, orderId: number): Promise<ActionResult> {
  const deleted = await db
    .delete(orders)
    .where(
      and(eq(orders.id, orderId), eq(orders.payment, false), isNull(orders.paymentReportedAt)),
    )
    .returning({ id: orders.id });
  return deleted.length
    ? success("Đã xoá đơn")
    : failure("Chỉ xoá được đơn chưa thanh toán.");
}
