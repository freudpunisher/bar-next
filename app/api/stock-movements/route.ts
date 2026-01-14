import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { stockMovements, products, users } from '@/lib/db/schema';
import { eq, desc, and, sql, gte, lte } from 'drizzle-orm';
import { ApiResponse, StockMovement } from '@/types';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const offset = (page - 1) * limit;
        const type = searchParams.get('type');
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        // Build conditions
        const conditions = [];
        if (type && type !== 'all') {
            conditions.push(eq(stockMovements.movementType, type as any));
        }
        if (startDate) {
            conditions.push(gte(stockMovements.movementDate, new Date(startDate)));
        }
        if (endDate) {
            // Adjust end date to include the full day
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            conditions.push(lte(stockMovements.movementDate, end));
        }

        const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

        // Get total count
        const totalCountResult = await db.select({
            count: sql<number>`count(*)`
        })
            .from(stockMovements)
            .where(whereClause);

        const totalCount = Number(totalCountResult[0].count);

        // Fetch movements with relations
        const movements = await db.query.stockMovements.findMany({
            where: whereClause,
            with: {
                product: true,
                user: true
            },
            orderBy: [desc(stockMovements.movementDate)],
            limit: limit,
            offset: offset,
        });

        console.log(`Stock movements query: page=${page}, limit=${limit}, type=${type}`);
        console.log(`Found ${movements.length} movements out of ${totalCount} total`);
        console.log(`Movement types in result:`, movements.map(m => m.movementType));

        const response: ApiResponse = {
            success: true,
            data: movements,
            meta: {
                total: totalCount,
                page: page,
                limit: limit,
                totalPages: Math.ceil(totalCount / limit)
            }
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching stock movements:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch stock movements' },
            { status: 500 }
        );
    }
}
