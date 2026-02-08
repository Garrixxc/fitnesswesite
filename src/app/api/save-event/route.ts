import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { eventId, reminderDays } = body;

        if (!eventId) {
            return NextResponse.json({ error: 'Event ID required' }, { status: 400 });
        }

        // Get user ID
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: { id: true },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Check if event exists
        const event = await prisma.event.findUnique({
            where: { id: eventId },
        });

        if (!event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 });
        }

        // Create or update saved event
        const savedEvent = await prisma.savedEvent.upsert({
            where: {
                userId_eventId: {
                    userId: user.id,
                    eventId,
                },
            },
            create: {
                userId: user.id,
                eventId,
                reminderDays: reminderDays || null,
            },
            update: {
                reminderDays: reminderDays || null,
            },
        });

        return NextResponse.json({ ok: true, savedEvent });
    } catch (e: any) {
        console.error('POST /api/save-event error:', e);
        return NextResponse.json({ error: 'Failed to save event' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { eventId } = body;

        if (!eventId) {
            return NextResponse.json({ error: 'Event ID required' }, { status: 400 });
        }

        // Get user ID
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: { id: true },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Delete saved event
        await prisma.savedEvent.delete({
            where: {
                userId_eventId: {
                    userId: user.id,
                    eventId,
                },
            },
        });

        return NextResponse.json({ ok: true });
    } catch (e: any) {
        console.error('DELETE /api/save-event error:', e);
        return NextResponse.json({ error: 'Failed to unsave event' }, { status: 500 });
    }
}
