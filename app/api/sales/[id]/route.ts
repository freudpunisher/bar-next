import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sales } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function PATCH(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;
        const body = await req.json();

        // Update sale to mark as paid
        const [updatedSale] = await db.update(sales)
            .set({
                isPaid: true,
                updatedAt: new Date(),
            })
            .where(eq(sales.id, id))
            .returning();

        if (!updatedSale) {
            return NextResponse.json(
                { success: false, error: 'Sale not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: updatedSale,
            message: 'Sale marked as paid successfully'
        });
    } catch (error) {
        console.error('Error updating sale:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to update sale' },
            { status: 500 }
        );
    }
}
