import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { RegistrationSchema } from '@/lib/validators/event';
import { sendEmail, getRegistrationConfirmationHtml } from '@/lib/email';

export async function POST(req: NextRequest) {
    try {
        const session = await auth();
        const body = await req.json();

        // Validate request body
        const validatedData = RegistrationSchema.parse(body);
        const { eventId, name, email, phone, age, gender, city, emergencyContact, registrationTypeId } = validatedData;

        // Check if event exists and is internal/free
        const event = await prisma.event.findUnique({
            where: { id: eventId },
            include: {
                registrationTypes: true,
            }
        });

        if (!event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 });
        }

        if (event.registrationMode !== 'INTERNAL') {
            return NextResponse.json({ error: 'This event does not support internal registration' }, { status: 400 });
        }

        // Check if it's actually free (for now we only support free internal)
        const isFree = event.registrationTypes.some(rt => rt.price === 0);
        if (!isFree) {
            // Future: Redirect to payment
        }

        // Check for existing registration for this email on this event
        const existingRegistration = await prisma.registration.findFirst({
            where: {
                eventId,
                email,
            }
        });

        if (existingRegistration) {
            return NextResponse.json({ error: 'You are already registered for this event with this email' }, { status: 400 });
        }

        // Create registration
        const registration = await prisma.registration.create({
            data: {
                eventId,
                registrationTypeId: registrationTypeId || null,
                userId: session?.user?.id || null, // Link to user if logged in
                name,
                email,
                phone,
                age: age ? parseInt(age.toString()) : null,
                gender,
                city,
                emergencyContact,
                status: 'CONFIRMED', // It's a free event, so confirm immediately
            }
        });

        // Send confirmation email (async, don't block response)
        try {
            const html = getRegistrationConfirmationHtml(
                event.title,
                name,
                new Date(event.startDate).toLocaleDateString('en-IN', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                }),
                event.location
            );

            sendEmail({
                to: email,
                subject: `Registration Confirmed: ${event.title}`,
                html,
            }).catch(err => console.error('Failed to send confirmation email async:', err));
        } catch (emailError) {
            console.error('Error preparing confirmation email:', emailError);
        }

        return NextResponse.json(registration, { status: 201 });

    } catch (error: any) {
        console.error('Registration error:', error);
        if (error.name === 'ZodError') {
            return NextResponse.json({ error: 'Invalid data provided', details: error.errors }, { status: 400 });
        }
        return NextResponse.json({ error: error.message || 'Failed to register' }, { status: 500 });
    }
}
