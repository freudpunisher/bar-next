
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { products } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { ApiResponse } from '@/types';

// Helper to extract ID params in App Router
// params is a Promise in recent Next.js versions, but typically resolved by the framework
// We'll treat it as standard { params: { id: string } } for now, but Nextjs 15 might require await
// Safest pattern for now:
type Props = {
    params: Promise<{ id: string }>
}

export async function PUT(req: NextRequest, { params }: Props) {
    try {
        const { id } = await params;
        const body = await req.json();

        const [updatedProduct] = await db
            .update(products)
            .set({ ...body, updatedAt: new Date() })
            .where(eq(products.id, id))
            .returning();

        if (!updatedProduct) {
            return NextResponse.json(
                { success: false, error: 'Product not found' },
                { status: 404 }
            );
        }

        const response: ApiResponse = {
            success: true,
            data: updatedProduct,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error updating product:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to update product' },
            { status: 500 }
        );
    }
}

export async function DELETE(req: NextRequest, { params }: Props) {
    try {
        const { id } = await params;

        // Hard delete or soft delete based on requirements. 
        // Schema has isActive, so maybe soft delete? But let's support real delete for now as per "DELETE" verb.
        // Or check if user wants soft delete. Schema has `isActive`.
        // Let's do a soft delete (update isActive = false) as it's safer for business apps, 
        // BUT the task implied "Delete", and typical CRUD often means DELETE sql.
        // However, usually "Archive" is better.
        // Let's implement actual DELETE for now, but could be switched to soft delete.
        // Actually, looking at schema, it has `isActive`. 
        // I'll stick to actual DELETE for the API verb DELETE, and maybe add a PATCH for archive?
        // Or just DELETE = row removal. 
        // The user didn't specify, so DELETE SQL is standard.

        // Wait, if there are relations (salesItems), a hard delete might fail or cascade.
        // Schema definition for relations: purchaseItems refer products.
        // Let's try hard delete. If it fails due to FK, we'll handle it.

        const [deletedProduct] = await db
            .delete(products)
            .where(eq(products.id, id))
            .returning();

        if (!deletedProduct) {
            return NextResponse.json(
                { success: false, error: 'Product not found' },
                { status: 404 }
            );
        }

        const response: ApiResponse = {
            success: true,
            data: deletedProduct,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error deleting product:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to delete product' },
            { status: 500 }
        );
    }
}
