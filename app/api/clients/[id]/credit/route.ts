import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sales } from '@/lib/db/schema';
import { eq, and, sql } from 'drizzle-orm';

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;

        // Calculate total unpaid credit for this client
        const result = await db
            .select({
                totalCredit: sql<string>`COALESCE(SUM(${sales.totalAmount}), 0)`,
                count: sql<number>`COUNT(*)`,
            })
            .from(sales)
            .where(
                and(
                    eq(sales.clientId, id),
                    eq(sales.paymentMethod, 'credit'),
                    eq(sales.isPaid, false)
                )
            );

        const totalCredit = result[0]?.totalCredit || '0';
        const unpaidCount = result[0]?.count || 0;

        return NextResponse.json({
            success: true,
            data: {
                clientId: id,
                totalCredit: parseFloat(totalCredit),
                unpaidCount,
            },
        });
    } catch (error) {
        console.error('Error fetching client credit:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch client credit' },
            { status: 500 }
        );
    }
}
