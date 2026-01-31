import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.email) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }
        const {
            registrationId,
            razorpayOrderId,
            razorpayPaymentId,
            razorpaySignature,
        } = await req.json();

        if (!registrationId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
            return NextResponse.json(
                { message: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Verify signature
        const text = `${razorpayOrderId}|${razorpayPaymentId}`;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
            .update(text)
            .digest('hex');

        if (expectedSignature !== razorpaySignature) {
            return NextResponse.json(
                { message: 'Invalid payment signature' },
                { status: 400 }
            );
        }

        // Update payment and registration
        const [payment, registration] = await prisma.$transaction([
            prisma.payment.updateMany({
                where: {
                    registrationId,
                    razorpayOrderId,
                },
                data: {
                    status: 'COMPLETED',
                    razorpayPaymentId,
                    razorpaySignature,
                },
            }),
            prisma.registration.update({
                where: { id: registrationId },
                data: { status: 'CONFIRMED' },
                include: {
                    event: true,
                    registrationOption: true,
                    user: true,
                    payment: true,
                },
            }),
        ]);

        // Send confirmation email
        try {
            const { sendEmail, emailTemplates } = await import('@/lib/email');

            await sendEmail({
                to: registration.user.email,
                subject: `Registration Confirmed: ${registration.event.title}`,
                html: emailTemplates.registrationConfirmation({
                    userName: registration.user.name || 'Athlete',
                    eventTitle: registration.event.title,
                    eventDate: registration.event.startDate.toLocaleDateString('en-IN', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                    }),
                    eventLocation: registration.event.location,
                    registrationType: registration.registrationOption?.name || 'Standard',
                    amount: registration.payment?.amount || 0,
                    bibNumber: registration.bibNumber || undefined,
                }),
            });
        } catch (emailError) {
            console.error('Failed to send confirmation email:', emailError);
            // Don't fail the payment verification if email fails
        }

        return NextResponse.json({ message: 'Payment verified successfully' });
    } catch (error: any) {
        console.error('Verify payment error:', error);
        return NextResponse.json(
            { message: error.message || 'Failed to verify payment' },
            { status: 500 }
        );
    }
}
