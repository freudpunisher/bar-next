ALTER TABLE "products" DROP CONSTRAINT "products_supplier_id_suppliers_id_fk";
--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "cost_price" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "selling_price" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "products" DROP COLUMN "purchase_unit";--> statement-breakpoint
ALTER TABLE "products" DROP COLUMN "sale_unit";--> statement-breakpoint
ALTER TABLE "products" DROP COLUMN "description";--> statement-breakpoint
ALTER TABLE "products" DROP COLUMN "barcode";--> statement-breakpoint
ALTER TABLE "products" DROP COLUMN "supplier_id";