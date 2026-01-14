
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { products } from '@/lib/db/schema';
import { desc, eq } from 'drizzle-orm';
import { ApiResponse } from '@/types';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const offset = (page - 1) * limit;

        // Get total count
        const totalCountResult = await db.select({ count: products.id }).from(products);
        const totalCount = totalCountResult.length; // Simple count for now, should ideally use count() if supported

        const paginatedProducts = await db.select()
            .from(products)
            .orderBy(desc(products.createdAt))
            .limit(limit)
            .offset(offset);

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
