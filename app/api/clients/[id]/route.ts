import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { clients } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { ApiResponse, Client } from '@/types';

export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const body: Partial<Client> = await request.json();
        const { id } = params;

        const [updatedClient] = await db.update(clients)
            .set({ ...body, updatedAt: new Date() })
            .where(eq(clients.id, id))
            .returning();

        if (!updatedClient) {
            return NextResponse.json(
                { success: false, error: 'Client not found' },
                { status: 404 }
            );
        }

        const response: ApiResponse<Client> = {
            success: true,
            data: updatedClient
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error updating client:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to update client' },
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

        await db.update(clients)
            .set({ isActive: false, updatedAt: new Date() })
            .where(eq(clients.id, id));

        const response: ApiResponse = {
            success: true
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error deleting client:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to delete client' },
            { status: 500 }
        );
    }
}
