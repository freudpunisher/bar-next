import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sales, saleItems, products, users, stockMovements } from '@/lib/db/schema';
import { eq, desc, sql } from 'drizzle-orm';
import { ApiResponse, Sale } from '@/types';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const offset = (page - 1) * limit;

        // Get total count and stats
        const totalCountResult = await db.select({
            count: sql<number>`count(*)`,
            totalRevenue: sql<string>`sum(total_amount)`
        }).from(sales);

        const totalCount = Number(totalCountResult[0].count);
        const totalRevenue = totalCountResult[0].totalRevenue || '0';

        const allSales = await db.query.sales.findMany({
            with: {
                items: {
                    with: {
                        product: true
                    }
                }
            },
            orderBy: [desc(sales.createdAt)],
            limit: limit,
            offset: offset,
        });

        const response: ApiResponse = {
            success: true,
            data: allSales,
            meta: {
                total: totalCount,
                page: page,
                limit: limit,
                totalPages: Math.ceil(totalCount / limit)
            }
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching sales:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch sales history' },
            { status: 500 }
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const {
            totalAmount,
            paymentMethod,
            items,
            subtotal,
            tax = 0,
            discount = 0,
            cashierId = null,
            clientId = null,
            notes = null
        } = body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return NextResponse.json(
                { success: false, error: 'Sale must include at least one item' },
                { status: 400 }
            );
        }

        // Generate unique sale number: SALE-20240107-XXXX
        const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        const saleNumber = `SALE-${dateStr}-${random}`;

        const result = await db.transaction(async (tx) => {
            // 1. Create Sale
            const [newSale] = await tx.insert(sales).values({
                saleNumber,
                subtotal: subtotal.toString(),
                tax: tax.toString(),
                discount: discount.toString(),
                totalAmount: totalAmount.toString(),
                paymentMethod,
                isPaid: paymentMethod !== 'credit', // Credit sales are unpaid by default
                cashierId,
                clientId,
                notes,
            }).returning();

            // 2. Create Sale Items and Update Stock
            for (const item of items) {
                // Fetch product for stock logic
                const [product] = await tx.select().from(products).where(eq(products.id, item.productId));

                // Insert item
                await tx.insert(saleItems).values({
                    saleId: newSale.id,
                    productId: item.productId,
                    quantity: item.quantity.toString(),
                    unitPrice: item.unitPrice.toString(),
                    totalPrice: item.totalPrice.toString(),
                });

                // Calculate stock deduction
                // If it's a portion sale, deduction = 1 / portionsPerUnit
                // If it's a bottle/unit sale, deduction = 1
                let deduction = Number(item.quantity) || 0;
                if (item.sellType === 'portion' && product.portionsPerUnit) {
                    deduction = deduction / Number(product.portionsPerUnit);
                }

                // Update product stock (decrement) if it's countable
                if (product.productType === 'countable') {
                    await tx.update(products)
                        .set({
                            currentStock: sql`${products.currentStock} - ${deduction}`
                        })
                        .where(eq(products.id, item.productId));
                }

                // Record stock movement (sale)
                await tx.insert(stockMovements).values({
                    productId: item.productId,
                    movementType: 'sale',
                    quantity: deduction.toString(),
                    referenceId: newSale.id,
                    notes: `Sale #${saleNumber}${item.sellType === 'portion' ? ` (${product.portionName})` : ''}`,
                    userId: cashierId,
                });
            }

            return newSale;
        });

        return NextResponse.json({
            success: true,
            data: result,
            message: `Sale ${saleNumber} processed successfully`
        });
    } catch (error) {
        console.error('Error creating sale:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to process order' },
            { status: 500 }
        );
    }
}
