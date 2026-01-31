import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createOTP } from '@/lib/otp';
import { sendEmail, emailTemplates } from '@/lib/email';

export async function POST(req: NextRequest) {
    try {
        const { email, purpose = 'LOGIN' } = await req.json();

        if (!email) {
            return NextResponse.json({ message: 'Email is required' }, { status: 400 });
        }

        // Find or create user
        let user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            // Create a new user for OTP login
            user = await prisma.user.create({
                data: {
                    email,
                    name: email.split('@')[0], // Temporary name
                },
            });
        }

        // Generate OTP
        const otp = await createOTP({
            userId: user.id,
            email: user.email,
            purpose,
        });

        // Send OTP via email
        await sendEmail({
            to: email,
            subject: 'Your FitnessHub Verification Code',
            html: emailTemplates.otpEmail({
                userName: user.name || 'User',
                otp,
            }),
        });

        return NextResponse.json({
            message: 'OTP sent successfully',
            userId: user.id,
        });
    } catch (error: any) {
        console.error('Send OTP error:', error);
        return NextResponse.json(
            { message: error.message || 'Failed to send OTP' },
            { status: 500 }
        );
    }
}
