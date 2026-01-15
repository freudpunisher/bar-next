import { products, purchases, purchaseItems, suppliers as suppliersTable, sales, saleItems, stockMovements, clients as clientsTable, users } from '@/lib/db/schema';
import { InferSelectModel, InferInsertModel } from 'drizzle-orm';

export type Product = InferSelectModel<typeof products>;
export type NewProduct = InferInsertModel<typeof products>;

export type Client = InferSelectModel<typeof clientsTable>;
export type NewClient = InferInsertModel<typeof clientsTable>;

export type User = InferSelectModel<typeof users>;
export type NewUser = InferInsertModel<typeof users>;

export type Supplier = InferSelectModel<typeof suppliersTable>;
export type NewSupplier = InferInsertModel<typeof suppliersTable>;

export type Purchase = InferSelectModel<typeof purchases> & {
    supplier?: Supplier;
    items?: (InferSelectModel<typeof purchaseItems> & { product?: Product })[];
};
export type NewPurchase = InferInsertModel<typeof purchases> & {
    items: InferInsertModel<typeof purchaseItems>[];
};

export type Sale = InferSelectModel<typeof sales> & {
    items?: (InferSelectModel<typeof saleItems> & { product?: Product })[];
};

export type NewSale = InferInsertModel<typeof sales> & {
    items: InferInsertModel<typeof saleItems>[];
};

export type StockMovement = InferSelectModel<typeof stockMovements> & {
    product?: Product;
    user?: User;
};

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    meta?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
