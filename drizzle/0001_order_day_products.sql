CREATE TABLE "order_day_products" (
	"order_date" date NOT NULL,
	"product_id" integer NOT NULL,
	CONSTRAINT "order_day_products_order_date_product_id_pk" PRIMARY KEY("order_date","product_id")
);
--> statement-breakpoint
ALTER TABLE "order_day_products" ADD CONSTRAINT "order_day_products_order_date_order_days_order_date_fk" FOREIGN KEY ("order_date") REFERENCES "public"."order_days"("order_date") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "order_day_products" ADD CONSTRAINT "order_day_products_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- Đợt đã tạo trước đây bán mọi món đang bán.
INSERT INTO "order_day_products" ("order_date", "product_id") SELECT "order_date", "id" FROM "order_days" CROSS JOIN "products" WHERE "is_active";
