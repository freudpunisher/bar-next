import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { purchases, purchaseItems, products, suppliers, stockMovements } from '@/lib/db/schema';
import { eq, desc, sql } from 'drizzle-orm';
import { ApiResponse, NewPurchase } from '@/types';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const offset = (page - 1) * limit;

        // Get total count
        const totalCountResult = await db.select({ count: sql<number>`count(*)` }).from(purchases);
        const totalCount = Number(totalCountResult[0].count);

        const allPurchases = await db.query.purchases.findMany({
            with: {
                supplier: true,
                items: {
                    with: {
                        product: true
                    }
                }
            },
            orderBy: [desc(purchases.createdAt)],
            limit: limit,
            offset: offset,
        });

        const response: ApiResponse = {
            success: true,
            data: allPurchases,
            meta: {
                total: totalCount,
                page: page,
                limit: limit,
                totalPages: Math.ceil(totalCount / limit)
            }
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching purchases:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch purchases' },
            { status: 500 }
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        const body: NewPurchase = await req.json();

        // Start a transaction for the entire purchase process
        const result = await db.transaction(async (tx) => {
            // 1. Insert the purchase
            const [newPurchase] = await tx.insert(purchases).values({
                purchaseNumber: body.purchaseNumber,
                supplierId: body.supplierId,
                totalAmount: body.totalAmount,
                status: body.status || 'pending',
                notes: body.notes,
                createdById: body.createdById, // In a real app, get this from session
            }).returning();

            // 2. Insert purchase items and update stock
            for (const item of body.items) {
                await tx.insert(purchaseItems).values({
                    purchaseId: newPurchase.id,
                    productId: item.productId,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                    totalPrice: item.totalPrice,
                });

                // 3. Update product stock and create movement (only if purchase is completed)
                if (body.status === 'completed') {
                    const [product] = await tx.select().from(products).where(eq(products.id, item.productId)).limit(1);

                    console.log(`Processing item for product ${item.productId}, status: ${body.status}`);

                    if (product) {
                        console.log(`Product found: ${product.name}, type: ${product.productType}`);

                        // Update stock only for countable products
                        if (product.productType === 'countable') {
                            const currentStock = Number(product.currentStock || 0);
                            const newStock = currentStock + Number(item.quantity);
                            await tx.update(products)
                                .set({ currentStock: newStock.toString() })
                                .where(eq(products.id, item.productId));
                            console.log(`Stock updated for ${product.name}: ${currentStock} -> ${newStock}`);
                        }

                        // 4. Record stock movement for ALL products (not just countable)
                        const movement = await tx.insert(stockMovements).values({
                            productId: item.productId,
                            movementType: 'purchase',
                            quantity: item.quantity,
                            referenceId: newPurchase.id,
                            notes: `Purchase #${newPurchase.purchaseNumber}`,
                            userId: body.createdById,
                        }).returning();
                        console.log(`Stock movement created for ${product.name}:`, movement[0]?.id);
                    } else {
                        console.log(`Product not found for ID: ${item.productId}`);
                    }
                } else {
                    console.log(`Purchase status is ${body.status}, skipping stock updates`);
                }
            }

            return newPurchase;
        });

        console.log('Purchase created successfully:', result.id);
        return NextResponse.json({ success: true, data: result });
    } catch (error) {
        console.error('Error creating purchase:', error);
        console.error('Error details:', error instanceof Error ? error.message : 'Unknown error');
        return NextResponse.json(
            { success: false, error: 'Failed to create purchase' },
            { status: 500 }
        );
    }
}
