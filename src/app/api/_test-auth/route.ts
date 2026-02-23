import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';

/**
 * TEST-ONLY API ROUTE
 * Allows Playwright E2E tests to obtain a valid session cookie for a seed user.
 * 
 * SECURITY:
 * 1. Only enabled when NEXT_PUBLIC_E2E_TEST_MODE is "true"
 * 2. This route should NOT be deployed to production.
 */
export async function POST(req: Request) {
    if (process.env.NEXT_PUBLIC_E2E_TEST_MODE !== 'true') {
        return NextResponse.json({ error: 'Test mode disabled' }, { status: 403 });
    }

    try {
        const { email } = await req.json();

        if (!email) {
            return NextResponse.json({ error: 'Email required' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { email },
            select: { id: true, role: true, email: true, name: true, phoneVerified: true }
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // This route is a placeholder for a mechanism that would actually sign the user in.
        // In a real NextAuth setup, we'd use the `encode` utility from `next-auth/jwt`
        // and set the cookie manually here, or use a mock provider.
        // For this implementation, we'll return the user info so the fixture can 
        // mock the session on the frontend if needed, OR we could use a custom
        // test-only strategy in [...nextauth].ts if we had control over it.

        // Since we want to test REAl API behavior, the best way in NextAuth is to 
        // use the `next-auth.session-token` cookie.

        return NextResponse.json({
            success: true,
            user,
            message: 'This endpoint serves as an auth bypass for E2E tests.'
        });
    } catch (error) {
        logger.error('Test auth bypass error:', { error });
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
