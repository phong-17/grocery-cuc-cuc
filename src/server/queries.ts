import "server-only";
import { and, asc, count, desc, eq, gte, inArray, isNotNull, isNull, lt, lte, or, sql, type SQL, type SQLWrapper } from "drizzle-orm";
import { unionAll } from "drizzle-orm/pg-core";
import { db } from "@/db";
import { orderDayProducts, orderDays, orders, products, users } from "@/db/schema";
import type { PaymentStatus } from "@/lib/orders";

const amount = sql<number>`${orders.quantity} * ${orders.unitPrice}`;
const isPending = sql`(not ${orders.payment} and ${orders.paymentReportedAt} is not null)`;
const isUnpaid = sql`(not ${orders.payment} and ${orders.paymentReportedAt} is null)`;

/** sum() của Postgres trả về bigint dạng chuỗi nên phải đổi sang number. */
const totalQuantity = sql<number>`coalesce(sum(${orders.quantity}), 0)`.mapWith(Number);
const totalAmount = sql<number>`coalesce(sum(${amount}), 0)`.mapWith(Number);
const paidAmount =
  sql<number>`coalesce(sum(${amount}) filter (where ${orders.payment}), 0)`.mapWith(Number);
const pendingAmount =
  sql<number>`coalesce(sum(${amount}) filter (where ${isPending}), 0)`.mapWith(Number);
const unpaidAmount =
  sql<number>`coalesce(sum(${amount}) filter (where ${isUnpaid}), 0)`.mapWith(Number);

/** Tên tài khoản, hoặc tên admin ghi hộ khi người đặt không có tài khoản. */
const buyerName = sql<string>`coalesce(${users.userName}, ${orders.customerName})`;

// ---------- User ----------

export function getUpcomingDays(today: string) {
  return db
    .select()
    .from(orderDays)
    .where(gte(orderDays.orderDate, today))
    .orderBy(asc(orderDays.orderDate));
}

export async function getOrderDay(orderDate: string) {
  const [day] = await db.select().from(orderDays).where(eq(orderDays.orderDate, orderDate));
  return day ?? null;
}

/** Các món đặt được trong một đợt. */
export function getDayMenu(orderDate: string) {
  return db
    .select({
      id: products.id,
      name: products.name,
      price: products.price,
      note: products.note,
    })
    .from(products)
    .innerJoin(orderDayProducts, eq(orderDayProducts.productId, products.id))
    .where(and(eq(orderDayProducts.orderDate, orderDate), eq(products.isActive, true)))
    .orderBy(asc(products.name));
}

export function getUserOrders(userId: number, orderDate: string) {
  return db
    .select({
      id: orders.id,
      productName: products.name,
      quantity: orders.quantity,
      unitPrice: orders.unitPrice,
      note: orders.note,
      payment: orders.payment,
      paymentReportedAt: orders.paymentReportedAt,
    })
    .from(orders)
    .innerJoin(products, eq(products.id, orders.productId))
    .where(and(eq(orders.userId, userId), eq(orders.orderDate, orderDate)))
    .orderBy(asc(orders.id));
}

/** Các ngày user còn đơn chưa thanh toán. */
export function getUserUnpaidDays(userId: number) {
  return db
    .select({ orderDate: orders.orderDate, amount: totalAmount })
    .from(orders)
    .where(and(eq(orders.userId, userId), eq(orders.payment, false), isNull(orders.paymentReportedAt)))
    .groupBy(orders.orderDate)
    .orderBy(asc(orders.orderDate));
}

export async function getLastOrderDate(userId: number): Promise<string | null> {
  const [row] = await db
    .select({ orderDate: orders.orderDate })
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.orderDate))
    .limit(1);
  return row?.orderDate ?? null;
}

// ---------- Admin ----------

/** Danh sách đợt cho ô chọn ngày, không cộng dồn đơn hàng. */
export function getDayOptions() {
  return db
    .select({ orderDate: orderDays.orderDate })
    .from(orderDays)
    .orderBy(desc(orderDays.orderDate));
}

/** Mọi ngày từ `today` trở đi và `past` ngày gần nhất đã qua. */
function recentDays(today: string, past: number) {
  const day = { orderDate: orderDays.orderDate };
  return unionAll(
    db.select(day).from(orderDays).where(gte(orderDays.orderDate, today)),
    db
      .select(day)
      .from(orderDays)
      .where(lt(orderDays.orderDate, today))
      .orderBy(desc(orderDays.orderDate))
      .limit(past),
  );
}

const menuIds = sql<number[]>`array(
  select ${orderDayProducts.productId} from ${orderDayProducts}
  where ${orderDayProducts.orderDate} = ${orderDays.orderDate}
)`;

/** Thực đơn của các ngày gần đây, cho hộp "Thêm đơn". Không đọc bảng orders. */
export function getDayMenus(today: string, past: number) {
  return db
    .select({ orderDate: orderDays.orderDate, productIds: menuIds })
    .from(orderDays)
    .where(inArray(orderDays.orderDate, recentDays(today, past)))
    .orderBy(desc(orderDays.orderDate));
}

/** Cộng đơn của đúng các ngày nằm trong `dates`. */
function daySummaries(dates: SQLWrapper) {
  return db
    .select({
      orderDate: orderDays.orderDate,
      isOpen: orderDays.isOpen,
      note: orderDays.note,
      productIds: menuIds,
      orderCount: count(orders.id),
      quantity: totalQuantity,
      amount: totalAmount,
      paid: paidAmount,
    })
    .from(orderDays)
    .leftJoin(orders, eq(orders.orderDate, orderDays.orderDate))
    .where(inArray(orderDays.orderDate, dates))
    .groupBy(orderDays.orderDate);
}

export const DAYS_PER_PAGE = 10;

/** Một trang ngày đặt hàng: ngày sắp tới xếp gần nhất trước, hết rồi tới các ngày đã qua, mới trước. */
export async function getDayPage(today: string, page: number) {
  const order = [
    sql`${orderDays.orderDate} < ${today}`,
    sql`abs(${orderDays.orderDate} - ${today}::date)`,
  ];
  const onPage = db
    .select({ orderDate: orderDays.orderDate })
    .from(orderDays)
    .orderBy(...order)
    .limit(DAYS_PER_PAGE)
    .offset((page - 1) * DAYS_PER_PAGE);
  const [[{ total }], days] = await Promise.all([
    db.select({ total: count() }).from(orderDays),
    daySummaries(onPage).orderBy(...order),
  ]);
  return { total, days };
}

/** Ngày bán được nhiều tiền nhất và ít nhất, tính các ngày đã tới. Bằng nhau thì lấy ngày mới hơn. */
export async function getRecordDays(today: string) {
  // Ngày chưa tới còn đang nhận đơn nên chưa đem ra so.
  const perDay = db
    .select({
      orderDate: orders.orderDate,
      quantity: totalQuantity.as("quantity"),
      amount: totalAmount.as("amount"),
    })
    .from(orders)
    .where(lte(orders.orderDate, today))
    .groupBy(orders.orderDate)
    .as("per_day");
  const rank = (direction: SQL) =>
    sql<number>`row_number() over (order by ${perDay.amount} ${direction}, ${perDay.orderDate} desc)`.mapWith(Number);
  const ranked = db
    .select({
      orderDate: perDay.orderDate,
      quantity: perDay.quantity,
      amount: perDay.amount,
      high: rank(sql`desc`).as("high"),
      low: rank(sql`asc`).as("low"),
    })
    .from(perDay)
    .as("ranked");
  const rows = await db.select().from(ranked).where(or(eq(ranked.high, 1), eq(ranked.low, 1)));
  return {
    highest: rows.find((row) => row.high === 1) ?? null,
    lowest: rows.find((row) => row.low === 1) ?? null,
  };
}

export async function getDashboard(orderDate: string | null) {
  const inScope = orderDate ? eq(orders.orderDate, orderDate) : undefined;
  // Gộp theo người trước rồi mới cộng: đọc bảng một lần, nhanh hơn count(distinct) nhiều lần.
  const perBuyer = db
    .select({
      quantity: totalQuantity.as("quantity"),
      amount: totalAmount.as("amount"),
      paid: paidAmount.as("paid"),
      pending: pendingAmount.as("pending"),
      unpaid: unpaidAmount.as("unpaid"),
    })
    .from(orders)
    .where(inScope)
    .groupBy(orders.userId, orders.customerName)
    .as("per_buyer");
  const total = (column: SQL.Aliased) =>
    sql<number>`coalesce(sum(${column}), 0)`.mapWith(Number);

  const [[totals], byProduct, debtors] = await Promise.all([
    db
      .select({
        quantity: total(perBuyer.quantity),
        amount: total(perBuyer.amount),
        paid: total(perBuyer.paid),
        pending: total(perBuyer.pending),
        unpaid: total(perBuyer.unpaid),
        buyers: count(),
      })
      .from(perBuyer),
    db
      .select({
        id: products.id,
        name: products.name,
        quantity: totalQuantity,
        amount: totalAmount,
      })
      .from(orders)
      .innerJoin(products, eq(products.id, orders.productId))
      .where(inScope)
      .groupBy(products.id)
      .orderBy(desc(totalQuantity), asc(products.name)),
    db
      .select({
        userId: users.id,
        customerName: orders.customerName,
        name: buyerName,
        phone: users.phone,
        unpaid: unpaidAmount,
      })
      .from(orders)
      .leftJoin(users, eq(users.id, orders.userId))
      .where(and(inScope, eq(orders.payment, false), isNull(orders.paymentReportedAt)))
      .groupBy(users.id, orders.customerName)
      .orderBy(desc(unpaidAmount), asc(buyerName)),
  ]);
  return { totals, byProduct, debtors };
}

export type OrderFilters = {
  orderDate: string | null;
  userId: number | null;
  customerName: string | null;
  productId: number | null;
  status: PaymentStatus | null;
};

export const ORDERS_PER_PAGE = 50;

function orderFilterCondition(filters: OrderFilters) {
  const byStatus = {
    paid: eq(orders.payment, true),
    pending: and(eq(orders.payment, false), isNotNull(orders.paymentReportedAt)),
    unpaid: and(eq(orders.payment, false), isNull(orders.paymentReportedAt)),
  };
  return and(
    filters.orderDate ? eq(orders.orderDate, filters.orderDate) : undefined,
    filters.userId ? eq(orders.userId, filters.userId) : undefined,
    filters.customerName ? eq(orders.customerName, filters.customerName) : undefined,
    filters.productId ? eq(orders.productId, filters.productId) : undefined,
    filters.status ? byStatus[filters.status] : undefined,
  );
}

export async function getOrders(filters: OrderFilters, page: number) {
  const where = orderFilterCondition(filters);
  const [rows, [totals]] = await Promise.all([
    db
      .select({
        id: orders.id,
        orderDate: orders.orderDate,
        buyerName,
        isGuest: sql<boolean>`${orders.userId} is null`,
        productName: products.name,
        quantity: orders.quantity,
        unitPrice: orders.unitPrice,
        note: orders.note,
        payment: orders.payment,
        paymentReportedAt: orders.paymentReportedAt,
      })
      .from(orders)
      .leftJoin(users, eq(users.id, orders.userId))
      .innerJoin(products, eq(products.id, orders.productId))
      .where(where)
      .orderBy(desc(orders.orderDate), asc(buyerName), asc(orders.id))
      .limit(ORDERS_PER_PAGE)
      .offset((page - 1) * ORDERS_PER_PAGE),
    db
      .select({ count: count(), quantity: totalQuantity, amount: totalAmount })
      .from(orders)
      .where(where),
  ]);
  return { rows, totals };
}

/** Các khoản user đã báo chuyển, gộp theo người và ngày để đối chiếu với sao kê. */
export function getPendingPayments() {
  return db
    .select({
      userId: users.id,
      userName: users.userName,
      orderDate: orders.orderDate,
      amount: totalAmount,
      orderIds: sql<number[]>`array_agg(${orders.id} order by ${orders.id})`,
      items: sql<string>`string_agg(${products.name} || ' × ' || ${orders.quantity}, ', ' order by ${orders.id})`,
    })
    .from(orders)
    .innerJoin(users, eq(users.id, orders.userId))
    .innerJoin(products, eq(products.id, orders.productId))
    .where(and(eq(orders.payment, false), isNotNull(orders.paymentReportedAt)))
    .groupBy(users.id, orders.orderDate)
    .orderBy(sql`min(${orders.paymentReportedAt})`);
}

export function getUserOptions() {
  return db
    .select({ id: users.id, name: users.userName })
    .from(users)
    .orderBy(asc(users.userName));
}

/** Tên những người không có tài khoản từng được đặt hộ. */
export async function getGuestNames(): Promise<string[]> {
  const rows = await db
    .selectDistinct({ name: orders.customerName })
    .from(orders)
    .where(isNotNull(orders.customerName))
    .orderBy(asc(orders.customerName));
  return rows.flatMap(({ name }) => name ?? []);
}

export function getProductOptions() {
  return db
    .select({
      id: products.id,
      name: products.name,
      price: products.price,
      isActive: products.isActive,
    })
    .from(products)
    .orderBy(asc(products.name));
}

export function getAllProducts() {
  return db
    .select()
    .from(products)
    .orderBy(desc(products.isActive), asc(products.name));
}

export function getUsersWithTotals() {
  return db
    .select({
      id: users.id,
      userName: users.userName,
      role: users.role,
      birthYear: users.birthYear,
      phone: users.phone,
      note: users.note,
      quantity: totalQuantity,
      amount: totalAmount,
      unpaid: unpaidAmount,
    })
    .from(users)
    .leftJoin(orders, eq(orders.userId, users.id))
    .groupBy(users.id)
    .orderBy(asc(users.userName));
}
