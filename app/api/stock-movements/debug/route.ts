import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { stockMovements } from '@/lib/db/schema';
import { desc } from 'drizzle-orm';

// Debug endpoint to check stock movements
export async function GET(req: NextRequest) {
    try {
        const allMovements = await db.query.stockMovements.findMany({
            with: {
                product: true,
                user: true
            },
            orderBy: [desc(stockMovements.movementDate)],
            limit: 20,
        });

        console.log('Total movements in DB:', allMovements.length);
        console.log('Movement types:', allMovements.map(m => m.movementType));

        return NextResponse.json({
            success: true,
            total: allMovements.length,
            movements: allMovements,
        });
    } catch (error) {
        console.error('Error in debug endpoint:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch movements' },
            { status: 500 }
        );
    }
}
