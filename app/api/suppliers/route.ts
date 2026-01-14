import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { suppliers } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { ApiResponse } from '@/types';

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
