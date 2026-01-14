import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { suppliers } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { ApiResponse, Supplier } from '@/types';

export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const body: Partial<Supplier> = await request.json();
        const { id } = params;

        const [updatedSupplier] = await db.update(suppliers)
            .set({ ...body, updatedAt: new Date() })
            .where(eq(suppliers.id, id))
            .returning();

        if (!updatedSupplier) {
            return NextResponse.json(
                { success: false, error: 'Supplier not found' },
                { status: 404 }
            );
        }

        const response: ApiResponse<Supplier> = {
            success: true,
            data: updatedSupplier
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error updating supplier:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to update supplier' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;

        await db.update(suppliers)
            .set({ isActive: false, updatedAt: new Date() })
            .where(eq(suppliers.id, id));

        const response: ApiResponse = {
            success: true
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error deleting supplier:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to delete supplier' },
            { status: 500 }
        );
    }
}
