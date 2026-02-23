import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcrypt';
import { logger } from '@/lib/logger';
import { z } from 'zod';

const RegistrationSchema = z.z.object({
    email: z.string().email(),
    password: z.string().min(8, 'Password must be at least 8 characters long'),
    name: z.string().min(2, 'Name is required'),
});

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const parsed = RegistrationSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: 'Invalid input data', details: parsed.error.flatten() },
                { status: 400 }
            );
        }

        const { email, password, name } = parsed.data;
        const normalizedEmail = email.toLowerCase().trim();

        // 1. Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email: normalizedEmail },
        });

        if (existingUser) {
            return NextResponse.json(
                { error: 'A user with this email already exists' },
                { status: 409 }
            );
        }

        // 2. Hash password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // 3. Create user
        const user = await prisma.user.create({
            data: {
                email: normalizedEmail,
                name,
                passwordHash,
                role: 'USER',
            },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                createdAt: true,
            },
        });

        logger.info('User registered successfully:', { userId: user.id });

        return NextResponse.json(
            { message: 'Registration successful', user },
            { status: 201 }
        );
    } catch (error) {
        logger.error('Registration error:', { error });
        return NextResponse.json(
            { error: 'Something went wrong. Please try again later.' },
            { status: 500 }
        );
    }
}