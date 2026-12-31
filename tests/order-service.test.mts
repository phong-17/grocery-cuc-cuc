import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "../src/db/schema";
import * as service from "../src/server/order-service";

const { orderDayProducts, orderDays, orders, products, users } = schema;

const client = new PGlite();
const db = drizzle(client, { schema });
await migrate(db, { migrationsFolder: "drizzle" });
after(() => client.close());

// Ví dụ của yêu cầu: hôm nay 31/12, admin mở đợt cho 08/01, user sửa được đến hết 07/01.
const TODAY = "2026-12-31";
const DAY = "2027-01-08";
const LAST_EDIT_DAY = "2027-01-07";

let lan: number, mai: number, bread: number, milk: number, retired: number;

beforeEach(async () => {
  await db.delete(orders);
  await db.delete(orderDays);
  await db.delete(products);
  await db.delete(users);
  [{ id: lan }, { id: mai }] = await db
    .insert(users)
    .values([
      { userName: "lan", passwordHash: "x" },
      { userName: "mai", passwordHash: "x" },
    ])
    .returning();
  [{ id: bread }, { id: milk }, { id: retired }] = await db
    .insert(products)
    .values([
      { name: "Bánh", price: 25000 },
      { name: "Sữa", price: 12000 },
      { name: "Món cũ", price: 1000, isActive: false },
    ])
    .returning();
  await service.createOrderDay(db, { today: TODAY, orderDate: DAY, note: null, productIds: menu() });
});

/** Thực đơn mặc định, có cả món đã ngừng bán. */
const menu = () => [bread, milk, retired];
const place = (overrides: Partial<Parameters<typeof service.placeOrders>[1]> = {}) =>
  service.placeOrders(db, {
    userId: lan,
    today: TODAY,
    orderDate: DAY,
    note: null,
    items: [{ productId: bread, quantity: 2 }],
    ...overrides,
  });
const allOrders = () => db.select().from(orders).orderBy(asc(orders.id));
const edit = (orderId: number, today = TODAY, userId = lan) =>
  service.updateOwnOrder(db, { userId, today, orderId, quantity: 5, note: "ít đường" });

test("chỉ đặt được cho ngày admin đã mở", async () => {
  assert.equal((await place({ orderDate: "2027-01-09" })).ok, false);
  assert.equal((await place()).ok, true);
  assert.equal((await allOrders()).length, 1);
});

test("đặt được đến hết hôm trước, tới ngày thì khoá", async () => {
  assert.equal((await place({ today: LAST_EDIT_DAY })).ok, true);
  assert.equal((await place({ today: DAY })).ok, false);
});

test("một lần đặt nhiều món tạo nhiều dòng và giữ giá lúc đặt", async () => {
  await place({
    items: [
      { productId: bread, quantity: 2 },
      { productId: milk, quantity: 3 },
    ],
  });
  await db.update(products).set({ price: 99000 }).where(eq(products.id, bread));
  const rows = await allOrders();
  assert.deepEqual(
    rows.map((r) => [r.productId, r.quantity, r.unitPrice]).sort(),
    [
      [bread, 2, 25000],
      [milk, 3, 12000],
    ].sort(),
  );
});

test("mỗi món giữ ghi chú riêng", async () => {
  await place({
    note: undefined,
    items: [
      { productId: bread, quantity: 1, note: "nướng giòn" },
      { productId: milk, quantity: 1, note: null },
    ],
  });
  const rows = await allOrders();
  assert.deepEqual(
    Object.fromEntries(rows.map((r) => [r.productId, r.note])),
    { [bread]: "nướng giòn", [milk]: null },
  );
});

test("không đặt được món đã ngừng bán", async () => {
  assert.equal((await place({ items: [{ productId: retired, quantity: 1 }] })).ok, false);
  assert.equal((await allOrders()).length, 0);
});

test("sửa được đến hết 07/01, từ 08/01 thì không", async () => {
  await place();
  const [order] = await allOrders();
  assert.equal((await edit(order.id, LAST_EDIT_DAY)).ok, true);
  assert.equal((await edit(order.id, DAY)).ok, false);
  assert.equal((await edit(order.id, "2027-01-09")).ok, false);
});

test("không sửa hay huỷ được đơn của người khác", async () => {
  await place();
  const [order] = await allOrders();
  assert.equal((await edit(order.id, TODAY, mai)).ok, false);
  const removed = await service.deleteOwnOrder(db, { userId: mai, today: TODAY, orderId: order.id });
  assert.equal(removed.ok, false);
  assert.equal((await allOrders())[0].quantity, 2);
});

test("admin đóng đợt thì user không đặt, không sửa, không huỷ được", async () => {
  await place();
  const [order] = await allOrders();
  await db.update(orderDays).set({ isOpen: false });
  assert.equal((await place()).ok, false);
  assert.equal((await edit(order.id)).ok, false);
  const removed = await service.deleteOwnOrder(db, { userId: lan, today: TODAY, orderId: order.id });
  assert.equal(removed.ok, false);
});

test("báo chuyển khoản rồi thì khoá sửa; admin từ chối thì mở lại", async () => {
  await place();
  const [order] = await allOrders();
  const report = await service.reportPayment(db, {
    userId: lan,
    orderIds: [order.id],
    expectedTotal: 50000,
  });
  assert.equal(report.ok, true);
  assert.equal((await edit(order.id)).ok, false);
  await service.changePayment(db, { orderIds: [order.id], change: "reject" });
  assert.equal((await edit(order.id)).ok, true);
});

test("admin xác nhận thì payment = true và khoá sửa", async () => {
  await place();
  const [order] = await allOrders();
  await service.changePayment(db, { orderIds: [order.id], change: "confirm" });
  assert.equal((await allOrders())[0].payment, true);
  assert.equal((await edit(order.id)).ok, false);
  assert.equal((await service.deleteUnpaidOrder(db, order.id)).ok, false);
});

test("báo chuyển khoản phải khớp số tiền và đúng chủ đơn", async () => {
  await place();
  const [order] = await allOrders();
  const report = (userId: number, expectedTotal: number) =>
    service.reportPayment(db, { userId, orderIds: [order.id], expectedTotal });
  assert.equal((await report(lan, 1000)).ok, false);
  assert.equal((await report(mai, 50000)).ok, false);
  assert.equal((await allOrders())[0].paymentReportedAt, null);
});

test("dời ngày thì đơn đi theo; không dời trùng ngày đã có", async () => {
  await place();
  await service.createOrderDay(db, { today: TODAY, orderDate: "2027-01-15", note: null, productIds: menu() });
  const move = (orderDate: string) =>
    service.updateOrderDay(db, { today: TODAY, currentDate: DAY, orderDate, note: null, productIds: menu() });
  assert.equal((await move("2027-01-15")).ok, false);
  assert.equal((await move(TODAY)).ok, false);
  assert.equal((await move("2027-01-12")).ok, true);
  assert.equal((await allOrders())[0].orderDate, "2027-01-12");
});

test("không tạo đợt cho hôm nay hoặc trùng ngày; không xoá đợt đã có đơn", async () => {
  const create = (orderDate: string) =>
    service.createOrderDay(db, { today: TODAY, orderDate, note: null, productIds: menu() });
  assert.equal((await create(TODAY)).ok, false);
  assert.equal((await create(DAY)).ok, false);
  await place();
  assert.equal((await service.deleteOrderDay(db, DAY)).ok, false);
  await db.delete(orders);
  assert.equal((await service.deleteOrderDay(db, DAY)).ok, true);
});

test("chỉ đặt được món có trong thực đơn của đợt; bỏ món thì đơn cũ vẫn giữ và sửa được", async () => {
  const setMenu = (productIds: number[], orderDate = DAY) =>
    service.updateOrderDay(db, { today: TODAY, currentDate: DAY, orderDate, note: null, productIds });
  const placeMilk = () => place({ items: [{ productId: milk, quantity: 1 }] });

  assert.equal((await placeMilk()).ok, true);
  assert.equal((await setMenu([bread, bread])).ok, true);
  assert.equal((await placeMilk()).ok, false);
  assert.equal((await place()).ok, true);
  const [milkOrder] = await allOrders();
  assert.equal(milkOrder.productId, milk);
  assert.equal((await edit(milkOrder.id)).ok, true);

  // Dời ngày thì thực đơn đi theo.
  assert.equal((await setMenu([milk], "2027-01-12")).ok, true);
  assert.deepEqual(await db.select().from(orderDayProducts), [
    { orderDate: "2027-01-12", productId: milk },
  ]);
});

test("admin thêm đơn cho tài khoản hoặc chỉ ghi tên, kể cả khi đợt đã đóng", async () => {
  await db.update(orderDays).set({ isOpen: false });
  const add = (buyer: { userId: number } | { customerName: string }, productId = bread) =>
    service.addOrders(db, {
      orderDate: DAY,
      note: null,
      items: [{ productId, quantity: 2 }],
      buyer,
    });

  assert.equal((await add({ userId: lan })).ok, true);
  assert.equal((await add({ customerName: "Chị Hoa" })).ok, true);
  assert.equal((await add({ customerName: "chị HOA" })).ok, true);
  assert.equal((await add({ userId: 999999 })).ok, false);
  assert.equal((await add({ customerName: "Chị Hoa" }, retired)).ok, false);
  assert.deepEqual(
    (await allOrders()).map((o) => [o.userId, o.customerName, o.unitPrice]),
    [
      [lan, null, 25000],
      [null, "Chị Hoa", 25000],
      [null, "Chị Hoa", 25000],
    ],
  );

  // User không đụng được vào đơn của người không có tài khoản, admin thì xác nhận được.
  const guestOrder = (await allOrders())[1];
  await db.update(orderDays).set({ isOpen: true });
  assert.equal((await edit(guestOrder.id)).ok, false);
  assert.equal(
    (await service.changePayment(db, { orderIds: [guestOrder.id], change: "confirm" })).ok,
    true,
  );
});

test("mỗi đơn phải có đúng một trong hai: tài khoản hoặc tên", async () => {
  const base = { productId: bread, orderDate: DAY, quantity: 1, unitPrice: 1 };
  await assert.rejects(async () => await db.insert(orders).values(base));
  await assert.rejects(
    async () => await db.insert(orders).values({ ...base, userId: lan, customerName: "Hoa" }),
  );
});
