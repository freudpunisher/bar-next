import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { suppliers } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { ApiResponse, Supplier, NewSupplier } from '@/types';

export async function GET() {
    try {
        const allSuppliers = await db.select()
            .from(suppliers)
            .where(eq(suppliers.isActive, true))
            .orderBy(desc(suppliers.createdAt));

        const response: ApiResponse = {
            success: true,
            data: allSuppliers
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching suppliers:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch suppliers' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const body: NewSupplier = await request.json();

        const [newSupplier] = await db.insert(suppliers)
            .values(body)
            .returning();

        const response: ApiResponse<Supplier> = {
            success: true,
            data: newSupplier
        };

        return NextResponse.json(response, { status: 201 });
    } catch (error) {
        console.error('Error creating supplier:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to create supplier' },
            { status: 500 }
        );
    }
}
