import { pgTable, uuid, varchar, text, boolean, timestamp, decimal, integer, pgEnum } from "drizzle-orm/pg-core"
import { relations } from "drizzle-orm"

// Enums
export const userRoleEnum = pgEnum("user_role", ["admin", "manager", "cashier"])
export const paymentMethodEnum = pgEnum("payment_method", ["cash", "card", "mobile_money", "credit"])
export const stockMovementTypeEnum = pgEnum("stock_movement_type", ["purchase", "sale", "adjustment", "waste"])
export const productTypeEnum = pgEnum("product_type", ["countable", "menu_item", "ingredient"])
export const productCategoryEnum = pgEnum("product_category", ["drinks", "food", "desserts", "lemonade", "liqueur", "whiskey", "beer", "wine", "cocktails", "coffee", "tea", "other"])
export const purchaseStatusEnum = pgEnum("purchase_status", ["pending", "completed", "cancelled"])

// Users Table
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  role: userRoleEnum("role").notNull().default("cashier"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

// Products Table
export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  sku: varchar("sku", { length: 100 }).unique(),
  category: productCategoryEnum("category").notNull(),
  productType: productTypeEnum("product_type").notNull().default("countable"),

  // Pricing
  sellingPrice: decimal("selling_price", { precision: 10, scale: 2 }),

  // Stock tracking (only for countable products)
  currentStock: decimal("current_stock", { precision: 10, scale: 2 }).default("0"),
  minStockLevel: decimal("min_stock_level", { precision: 10, scale: 2 }).default("10"),

  isActive: boolean("is_active").notNull().default(true),

  // Portion Selling (for professional bar management)
  allowPortionSelling: boolean("allow_portion_selling").notNull().default(false),
  portionName: varchar("portion_name", { length: 50 }), // e.g., "Gode", "Glass", "Shot"
  portionPrice: decimal("portion_price", { precision: 10, scale: 2 }),
  portionsPerUnit: integer("portions_per_unit"), // How many portions in one unit (e.g., 10 shots per bottle)

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

// Suppliers Table
export const suppliers = pgTable("suppliers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  contactPerson: varchar("contact_person", { length: 255 }),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

// Purchases Table
export const purchases = pgTable("purchases", {
  id: uuid("id").defaultRandom().primaryKey(),
  purchaseNumber: varchar("purchase_number", { length: 100 }).notNull().unique(),
  supplierId: uuid("supplier_id")
    .notNull()
    .references(() => suppliers.id),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  status: purchaseStatusEnum("status").notNull().default("pending"),
  notes: text("notes"),
  purchaseDate: timestamp("purchase_date").defaultNow().notNull(),
  createdById: uuid("created_by_id")
    .references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

// Purchase Items Table
export const purchaseItems = pgTable("purchase_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  purchaseId: uuid("purchase_id")
    .notNull()
    .references(() => purchases.id, { onDelete: "cascade" }),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

// Sales Table
export const sales = pgTable("sales", {
  id: uuid("id").defaultRandom().primaryKey(),
  saleNumber: varchar("sale_number", { length: 100 }).notNull().unique(),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  tax: decimal("tax", { precision: 10, scale: 2 }).notNull().default("0"),
  discount: decimal("discount", { precision: 10, scale: 2 }).notNull().default("0"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: paymentMethodEnum("payment_method").notNull(),
  isPaid: boolean("is_paid").notNull().default(true), // For credit sales tracking
  cashierId: uuid("cashier_id")
    .references(() => users.id),
  clientId: uuid("client_id")
    .references(() => clients.id),
  notes: text("notes"),
  saleDate: timestamp("sale_date").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

// Sale Items Table
export const saleItems = pgTable("sale_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  saleId: uuid("sale_id")
    .notNull()
    .references(() => sales.id, { onDelete: "cascade" }),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

// Stock Movements Table (for inventory tracking)
export const stockMovements = pgTable("stock_movements", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id),
  movementType: stockMovementTypeEnum("movement_type").notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  referenceId: uuid("reference_id"), // Can be saleId, purchaseId, etc.
  notes: text("notes"),
  userId: uuid("user_id")
    .references(() => users.id),
  movementDate: timestamp("movement_date").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

// Clients Table
export const clients = pgTable("clients", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

// Business Settings Table
export const businessSettings = pgTable("business_settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  businessName: varchar("business_name", { length: 255 }).notNull(),
  address: text("address"),
  phone: varchar("phone", { length: 50 }),
  email: varchar("email", { length: 255 }),
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }).default("0"),
  currency: varchar("currency", { length: 10 }).notNull().default("USD"),
  receiptFooter: text("receipt_footer"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  sales: many(sales),
  purchases: many(purchases),
  stockMovements: many(stockMovements),
}))

export const clientsRelations = relations(clients, ({ many }) => ({
  sales: many(sales),
}))

export const suppliersRelations = relations(suppliers, ({ many }) => ({
  products: many(products),
  purchases: many(purchases),
}))

export const productsRelations = relations(products, ({ one, many }) => ({
  purchaseItems: many(purchaseItems),
  saleItems: many(saleItems),
  stockMovements: many(stockMovements),
}))

export const purchasesRelations = relations(purchases, ({ one, many }) => ({
  supplier: one(suppliers, {
    fields: [purchases.supplierId],
    references: [suppliers.id],
  }),
  createdBy: one(users, {
    fields: [purchases.createdById],
    references: [users.id],
  }),
  items: many(purchaseItems),
}))

export const purchaseItemsRelations = relations(purchaseItems, ({ one }) => ({
  purchase: one(purchases, {
    fields: [purchaseItems.purchaseId],
    references: [purchases.id],
  }),
  product: one(products, {
    fields: [purchaseItems.productId],
    references: [products.id],
  }),
}))

export const salesRelations = relations(sales, ({ one, many }) => ({
  cashier: one(users, {
    fields: [sales.cashierId],
    references: [users.id],
  }),
  client: one(clients, {
    fields: [sales.clientId],
    references: [clients.id],
  }),
  items: many(saleItems),
}))

export const saleItemsRelations = relations(saleItems, ({ one }) => ({
  sale: one(sales, {
    fields: [saleItems.saleId],
    references: [sales.id],
  }),
  product: one(products, {
    fields: [saleItems.productId],
    references: [products.id],
  }),
}))

export const stockMovementsRelations = relations(stockMovements, ({ one }) => ({
  product: one(products, {
    fields: [stockMovements.productId],
    references: [products.id],
  }),
  user: one(users, {
    fields: [stockMovements.userId],
    references: [users.id],
  }),
}))

// Type exports for TypeScript
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Client = typeof clients.$inferSelect
export type NewClient = typeof clients.$inferInsert
export type Product = typeof products.$inferSelect
export type NewProduct = typeof products.$inferInsert
export type Supplier = typeof suppliers.$inferSelect
export type NewSupplier = typeof suppliers.$inferInsert
export type Purchase = typeof purchases.$inferSelect
export type NewPurchase = typeof purchases.$inferInsert
export type PurchaseItem = typeof purchaseItems.$inferSelect
export type NewPurchaseItem = typeof purchaseItems.$inferInsert
export type Sale = typeof sales.$inferSelect
export type NewSale = typeof sales.$inferInsert
export type SaleItem = typeof saleItems.$inferSelect
export type NewSaleItem = typeof saleItems.$inferInsert
export type StockMovement = typeof stockMovements.$inferSelect
export type NewStockMovement = typeof stockMovements.$inferInsert
export type BusinessSettings = typeof businessSettings.$inferSelect
export type NewBusinessSettings = typeof businessSettings.$inferInsert
