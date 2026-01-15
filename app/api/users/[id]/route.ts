import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { ApiResponse } from '@/types';

import { hashPassword } from '@/lib/auth';

export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json();
        const { id } = params;

        const updateData: any = { ...body, updatedAt: new Date() };
        if (body.password) {
            updateData.password = await hashPassword(body.password);
        } else {
            delete updateData.password;
        }

        // Ensure we don't return password
        const [updatedUser] = await db.update(users)
            .set(updateData)
            .where(eq(users.id, id))
            .returning({
                id: users.id,
                email: users.email,
                fullName: users.fullName,
                role: users.role,
                isActive: users.isActive,
                createdAt: users.createdAt,
                updatedAt: users.updatedAt,
            });

        if (!updatedUser) {
            return NextResponse.json(
                { success: false, error: 'User not found' },
                { status: 404 }
            );
        }

        const response: ApiResponse = {
            success: true,
            data: updatedUser
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error updating user:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to update user' },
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

        // Set isActive to false instead of hard deleting
        const [deletedUser] = await db.update(users)
            .set({
                isActive: false,
                updatedAt: new Date()
            })
            .where(eq(users.id, id))
            .returning();

        if (!deletedUser) {
            return NextResponse.json(
                { success: false, error: 'User not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, data: deletedUser });
    } catch (error) {
        console.error('Error disabling user:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to disable user' },
            { status: 500 }
        );
    }
}
