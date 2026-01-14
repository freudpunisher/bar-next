ALTER TABLE "products" ALTER COLUMN "current_stock" SET DATA TYPE numeric(10, 2);--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "current_stock" SET DEFAULT '0';--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "min_stock_level" SET DATA TYPE numeric(10, 2);--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "min_stock_level" SET DEFAULT '10';--> statement-breakpoint
ALTER TABLE "purchases" ALTER COLUMN "created_by_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "sales" ALTER COLUMN "cashier_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "stock_movements" ALTER COLUMN "user_id" DROP NOT NULL;