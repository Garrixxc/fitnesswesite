import { NextRequest, NextResponse } from 'next/server';
import { verifyOTP } from '@/lib/otp';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
    try {
        const { userId, otp, purpose = 'LOGIN' } = await req.json();

        if (!userId || !otp) {
            return NextResponse.json(
                { message: 'User ID and OTP are required' },
                { status: 400 }
            );
        }

        // Verify OTP
        const isValid = await verifyOTP(userId, otp, purpose);

        if (!isValid) {
            return NextResponse.json(
                { message: 'Invalid or expired OTP' },
                { status: 400 }
            );
        }

        // If email verification, mark email as verified
        if (purpose === 'EMAIL_VERIFICATION') {
            await prisma.user.update({
                where: { id: userId },
                data: { emailVerified: new Date() },
            });
        }

        // Get user data
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                emailVerified: true,
            },
        });

        return NextResponse.json({
            message: 'OTP verified successfully',
            user,
        });
    } catch (error: any) {
        console.error('Verify OTP error:', error);
        return NextResponse.json(
            { message: error.message || 'Failed to verify OTP' },
            { status: 500 }
        );
    }
}
