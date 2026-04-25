import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin, AuthError, errorResponse } from '@/lib/rbac';
import { logAdminAction } from '@/lib/audit';
import { validateBulkPublishable } from '@/lib/validators/event';

export const dynamic = 'force-dynamic';

const MAX_BATCH_SIZE = 100;

/**
 * POST /api/admin/events/bulk/publish
 * Bulk publish events that pass the validation gate.
 * Returns { succeeded, skipped } to allow partial success.
 */
export async function POST(req: NextRequest) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const body = await req.json();
        const { eventIds } = body as { eventIds: string[] };

        if (!Array.isArray(eventIds) || eventIds.length === 0) {
            return errorResponse(400, 'INVALID_INPUT', 'eventIds must be a non-empty array');
        }
        if (eventIds.length > MAX_BATCH_SIZE) {
            return errorResponse(400, 'BATCH_TOO_LARGE', `Maximum ${MAX_BATCH_SIZE} events per request`);
        }

        // Fetch all events with fields needed for validation
        const events = await prisma.event.findMany({
            where: { id: { in: eventIds } },
            select: {
                id: true,
                title: true,
                status: true,
                coverImage: true,
                startDate: true,
                city: true,
                registrationMode: true,
                externalRegistrationUrl: true,
                deletedAt: true,
                _count: { select: { registrationTypes: true } },
            },
        });

        const found = new Map(events.map(e => [e.id, e]));
        const succeeded: string[] = [];
        const skipped: Array<{ id: string; title: string; reason: string }> = [];

        // Validate each event
        for (const id of eventIds) {
            const event = found.get(id);
            if (!event) {
                skipped.push({ id, title: '(not found)', reason: 'Event not found' });
                continue;
            }
            if (event.deletedAt) {
                skipped.push({ id, title: event.title, reason: 'Event is deleted' });
                continue;
            }
            const result = validateBulkPublishable(event);
            if (!result.ok) {
                skipped.push({ id, title: event.title, reason: result.reason });
                continue;
            }
            succeeded.push(id);
        }

        // Apply in a single transaction
        if (succeeded.length > 0) {
            await prisma.$transaction(
                succeeded.map(id =>
                    prisma.event.update({
                        where: { id },
                        data: { status: 'PUBLISHED', updatedById: user.id },
                    })
                )
            );

            // Audit log each
            for (const id of succeeded) {
                const event = found.get(id)!;
                void logAdminAction({
                    adminUserId: user.id,
                    action: 'event.bulk_publish',
                    entityType: 'Event',
                    entityId: id,
                    before: { status: event.status },
                    after: { status: 'PUBLISHED' },
                    req,
                });
            }
        }

        return NextResponse.json({ succeeded, skipped });
    } catch (e: unknown) {
        if (e instanceof AuthError) return errorResponse(e.status, e.code, e.message);
        console.error('POST /api/admin/events/bulk/publish error:', e);
        return errorResponse(500, 'INTERNAL_ERROR', 'Failed to bulk publish');
    }
}
