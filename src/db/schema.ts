import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    userName: text("user_name").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    role: text("role", { enum: ["user", "admin"] }).notNull().default("user"),
    birthYear: integer("birth_year"),
    phone: text("phone"),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [check("users_role_check", sql`${t.role} in ('user', 'admin')`)],
);

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    price: integer("price").notNull(), // đơn vị: đồng
    note: text("note"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [check("products_price_check", sql`${t.price} >= 0`)],
);

/** Đợt đặt do admin mở. User chỉ đặt được cho ngày có trong bảng này. */
export const orderDays = pgTable("order_days", {
  orderDate: date("order_date", { mode: "string" }).primaryKey(),
  isOpen: boolean("is_open").notNull().default(true),
  note: text("note"),
  createdAt: createdAt(),
});

/** Thực đơn của từng đợt: user chỉ đặt được những món có trong bảng này. */
export const orderDayProducts = pgTable(
  "order_day_products",
  {
    orderDate: date("order_date", { mode: "string" })
      .notNull()
      .references(() => orderDays.orderDate, { onDelete: "cascade", onUpdate: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.orderDate, t.productId] })],
);

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    // Admin đặt hộ người không có tài khoản thì userId trống và có customerName.
    userId: integer("user_id").references(() => users.id, { onDelete: "restrict" }),
    customerName: text("customer_name"),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    // onUpdate cascade: admin dời ngày của đợt thì các đơn đi theo.
    orderDate: date("order_date", { mode: "string" })
      .notNull()
      .references(() => orderDays.orderDate, { onDelete: "restrict", onUpdate: "cascade" }),
    quantity: integer("quantity").notNull(),
    unitPrice: integer("unit_price").notNull(), // giá lúc đặt, không đổi theo products.price
    payment: boolean("payment").notNull().default(false),
    paymentReportedAt: timestamp("payment_reported_at", { withTimezone: true }),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [
    check("orders_buyer_check", sql`num_nonnulls(${t.userId}, ${t.customerName}) = 1`),
    check("orders_quantity_check", sql`${t.quantity} between 1 and 99`),
    index("orders_order_date_idx").on(t.orderDate),
    index("orders_user_id_idx").on(t.userId),
    index("orders_product_id_idx").on(t.productId),
    // Phần lớn đơn đã thanh toán, nên tìm người nợ và khoản chờ duyệt chỉ cần quét nhóm nhỏ này.
    index("orders_unpaid_idx").on(t.orderDate).where(sql`not ${t.payment}`),
    index("orders_customer_name_idx").on(t.customerName).where(sql`${t.customerName} is not null`),
  ],
);

/** Bộ đếm chống spam và dò mật khẩu, xem src/server/rate-limit.ts. */
export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").primaryKey(),
    count: integer("count").notNull(),
    resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("rate_limits_reset_at_idx").on(t.resetAt)],
);

export type User = typeof users.$inferSelect;
export type Product = typeof products.$inferSelect;
export type OrderDay = typeof orderDays.$inferSelect;
