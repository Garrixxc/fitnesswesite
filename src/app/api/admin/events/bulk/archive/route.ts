import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin, AuthError, errorResponse } from '@/lib/rbac';
import { logAdminAction } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const MAX_BATCH_SIZE = 100;

/**
 * POST /api/admin/events/bulk/archive
 * Bulk archive events. No validation gate.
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

        const events = await prisma.event.findMany({
            where: { id: { in: eventIds }, deletedAt: null },
            select: { id: true, title: true, status: true },
        });

        const found = new Map(events.map(e => [e.id, e]));
        const succeeded: string[] = [];
        const skipped: Array<{ id: string; title: string; reason: string }> = [];

        for (const id of eventIds) {
            const event = found.get(id);
            if (!event) {
                skipped.push({ id, title: '(not found)', reason: 'Event not found or deleted' });
                continue;
            }
            if (event.status === 'ARCHIVED') {
                skipped.push({ id, title: event.title, reason: 'Already archived' });
                continue;
            }
            succeeded.push(id);
        }

        if (succeeded.length > 0) {
            await prisma.$transaction(
                succeeded.map(id =>
                    prisma.event.update({
                        where: { id },
                        data: { status: 'ARCHIVED', updatedById: user.id },
                    })
                )
            );

            for (const id of succeeded) {
                const event = found.get(id)!;
                void logAdminAction({
                    adminUserId: user.id,
                    action: 'event.bulk_archive',
                    entityType: 'Event',
                    entityId: id,
                    before: { status: event.status },
                    after: { status: 'ARCHIVED' },
                    req,
                });
            }
        }

        return NextResponse.json({ succeeded, skipped });
    } catch (e: unknown) {
        if (e instanceof AuthError) return errorResponse(e.status, e.code, e.message);
        console.error('POST /api/admin/events/bulk/archive error:', e);
        return errorResponse(500, 'INTERNAL_ERROR', 'Failed to bulk archive');
    }
}
