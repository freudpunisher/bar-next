
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { products } from '@/lib/db/schema';
import { desc, eq, and, sql } from 'drizzle-orm';
import { ApiResponse } from '@/types';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limitParam = searchParams.get('limit') || '10';
        const isAll = limitParam === 'all';
        const limit = isAll ? 0 : parseInt(limitParam);
        const category = searchParams.get('category');
        const type = searchParams.get('type');
        const offset = (page - 1) * limit;

        const whereConditions = [];
        if (category && category !== 'all') {
            whereConditions.push(eq(products.category, category as any));
        }
        if (type && type !== 'all') {
            whereConditions.push(eq(products.productType, type as any));
        }

        const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

        // Get total count with filters
        const totalCountResult = await db.select({ count: sql<number>`count(*)` })
            .from(products)
            .where(whereClause);
        const totalCount = Number(totalCountResult[0]?.count || 0);

        let query = db.select()
            .from(products)
            .where(whereClause)
            .orderBy(desc(products.createdAt));

        if (!isAll) {
            query = query.limit(limit).offset(offset) as any;
        }

        const paginatedProducts = await query;

        const totalPages = isAll ? 1 : Math.ceil(totalCount / (limit || 1));

        const response: ApiResponse = {
            success: true,
            data: paginatedProducts,
            meta: {
                total: totalCount,
                page: page,
                limit: limit,
                totalPages: Math.ceil(totalCount / limit)
            }
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching products:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch products' },
            { status: 500 }
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        // Basic validation could go here or use Zod

        const [newProduct] = await db.insert(products).values(body).returning();

        const response: ApiResponse = {
            success: true,
            data: newProduct,
        };

        return NextResponse.json(response, { status: 201 });
    } catch (error) {
        console.error('Error creating product:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to create product' },
            { status: 500 }
        );
    }
}
