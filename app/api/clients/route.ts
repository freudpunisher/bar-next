import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { clients } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { ApiResponse, Client, NewClient } from '@/types';

export async function GET() {
    try {
        const allClients = await db.select()
            .from(clients)
            .where(eq(clients.isActive, true))
            .orderBy(desc(clients.createdAt));

        const response: ApiResponse = {
            success: true,
            data: allClients
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching clients:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch clients' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const body: NewClient = await request.json();

        const [newClient] = await db.insert(clients)
            .values(body)
            .returning();

        const response: ApiResponse<Client> = {
            success: true,
            data: newClient
        };

        return NextResponse.json(response, { status: 201 });
    } catch (error) {
        console.error('Error creating client:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to create client' },
            { status: 500 }
        );
    }
}
