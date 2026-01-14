ALTER TABLE "products" ALTER COLUMN "product_type" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "product_type" SET DEFAULT 'countable'::text;--> statement-breakpoint
DROP TYPE "public"."product_type";--> statement-breakpoint
CREATE TYPE "public"."product_type" AS ENUM('countable', 'menu_item', 'ingredient');--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "product_type" SET DEFAULT 'countable'::"public"."product_type";--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "product_type" SET DATA TYPE "public"."product_type" USING "product_type"::"public"."product_type";--> statement-breakpoint
ALTER TABLE "products" DROP COLUMN "cost_price";