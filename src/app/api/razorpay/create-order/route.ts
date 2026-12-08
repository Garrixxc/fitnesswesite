import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import Razorpay from 'razorpay';

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.email) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { eventId, registrationTypeId } = await req.json();

        if (!eventId || !registrationTypeId) {
            return NextResponse.json(
                { message: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Get user
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }

        // Get registration type
        const registrationType = await prisma.registrationTypeOption.findUnique({
            where: { id: registrationTypeId },
            include: { event: true },
        });

        if (!registrationType) {
            return NextResponse.json(
                { message: 'Registration type not found' },
                { status: 404 }
            );
        }

        // Events that take manual UPI are confirmed only by the organiser's approval.
        if (registrationType.event.upiId) {
            return NextResponse.json(
                { message: 'This event takes payment by UPI on the event page' },
                { status: 400 }
            );
        }

        // Check if user already registered for this event
        const existingRegistration = await prisma.registration.findFirst({
            where: {
                email: session.user.email,
                eventId,
                status: { in: ['PENDING', 'CONFIRMED'] }, // Only check active registrations
            },
        });

        if (existingRegistration) {
            return NextResponse.json(
                {
                    message: 'You already have a registration for this event. Check "My Registrations" to view it.',
                    registrationId: existingRegistration.id
                },
                { status: 400 }
            );
        }

        // Create Razorpay order
        const amount = registrationType.price * 100; // Convert to paise
        const order = await razorpay.orders.create({
            amount,
            currency: registrationType.event.currency,
            receipt: `reg_${Date.now()}`,
            notes: {
                eventId,
                registrationTypeId,
                userId: user.id,
            },
        });

        // Create pending registration
        const registration = await prisma.registration.create({
            data: {
                userId: user.id,
                eventId,
                registrationTypeId,
                name: user.name || '',
                email: user.email,
                phone: user.phone || '',
                status: 'PENDING',
            },
        });

        // Create pending payment
        await prisma.payment.create({
            data: {
                registrationId: registration.id,
                amount: registrationType.price,
                currency: registrationType.event.currency,
                status: 'PENDING',
                razorpayOrderId: order.id,
            },
        });

        return NextResponse.json({
            orderId: order.id,
            amount,
            currency: registrationType.event.currency,
            registrationId: registration.id,
        });
    } catch (error: any) {
        console.error('Create order error:', error);
        return NextResponse.json(
            { message: error.message || 'Failed to create order' },
            { status: 500 }
        );
    }
}
