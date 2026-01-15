import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { ApiResponse, User, NewUser } from '@/types';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const isActiveParam = searchParams.get('isActive');

        let whereClause = undefined;
        if (isActiveParam !== null) {
            whereClause = eq(users.isActive, isActiveParam === 'true');
        }

        const allUsers = await db.select({
            id: users.id,
            email: users.email,
            fullName: users.fullName,
            role: users.role,
            isActive: users.isActive,
            createdAt: users.createdAt,
            updatedAt: users.updatedAt,
        })
            .from(users)
            .where(whereClause)
            .orderBy(desc(users.createdAt));

        const response: ApiResponse = {
            success: true,
            data: allUsers
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching users:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch users' },
            { status: 500 }
        );
    }
}

import { hashPassword } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const body: NewUser = await request.json();

        // Hash the password
        const hashedPassword = await hashPassword(body.password || 'changeme');

        const [newUser] = await db.insert(users)
            .values({
                ...body,
                password: hashedPassword,
            })
            .returning({
                id: users.id,
                email: users.email,
                fullName: users.fullName,
                role: users.role,
                isActive: users.isActive,
                createdAt: users.createdAt,
                updatedAt: users.updatedAt,
            });

        const response: ApiResponse = {
            success: true,
            data: newUser
        };

        return NextResponse.json(response, { status: 201 });
    } catch (error) {
        console.error('Error creating user:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to create user' },
            { status: 500 }
        );
    }
}
