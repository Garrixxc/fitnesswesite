import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin, AuthError, errorResponse } from '@/lib/rbac';
import { logBulkAdminAction } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const MAX_BATCH_SIZE = 100;

/**
 * POST /api/admin/events/bulk/delete
 * Hard-delete events. Safety gate: ALL events must be DRAFT + source='scraped'.
 * If any event fails the gate, the ENTIRE batch is rejected.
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

        // Fetch all events — we need to verify every single one
        const events = await prisma.event.findMany({
            where: { id: { in: eventIds } },
            select: { id: true, title: true, status: true, source: true },
        });

        const found = new Map(events.map(e => [e.id, e]));

        // Validate ALL events — reject entire batch if ANY fails
        const violations: Array<{ id: string; title: string; reason: string }> = [];

        for (const id of eventIds) {
            const event = found.get(id);
            if (!event) {
                violations.push({ id, title: '(not found)', reason: 'Event not found' });
                continue;
            }
            if (event.status !== 'DRAFT') {
                violations.push({ id, title: event.title, reason: `Status is ${event.status}, must be DRAFT` });
            }
            if (event.source !== 'scraped') {
                violations.push({ id, title: event.title, reason: `Source is "${event.source ?? 'manual'}", only scraped events can be bulk-deleted` });
            }
        }

        if (violations.length > 0) {
            // Audit the rejected attempt too
            void logBulkAdminAction({
                adminUserId: user.id,
                action: 'event.bulk_delete_rejected',
                entityType: 'Event',
                targetIds: eventIds,
                metadata: { violations, reason: 'Safety gate failed' },
                req,
            });

            return NextResponse.json(
                {
                    error: {
                        code: 'SAFETY_GATE_FAILED',
                        message: `Cannot bulk delete: ${violations.length} event(s) failed safety check. All events must be DRAFT + scraped.`,
                        violations,
                    },
                },
                { status: 400 }
            );
        }

        // Hard delete in a single transaction
        await prisma.$transaction(
            eventIds.map(id =>
                prisma.event.delete({ where: { id } })
            )
        );

        // Audit the successful deletion
        void logBulkAdminAction({
            adminUserId: user.id,
            action: 'event.bulk_hard_delete',
            entityType: 'Event',
            targetIds: eventIds,
            metadata: {
                deletedEvents: eventIds.map(id => {
                    const e = found.get(id);
                    return { id, title: e?.title, source: e?.source };
                }),
            },
            req,
        });

        return NextResponse.json({
            succeeded: eventIds,
            skipped: [],
        });
    } catch (e: unknown) {
        if (e instanceof AuthError) return errorResponse(e.status, e.code, e.message);
        console.error('POST /api/admin/events/bulk/delete error:', e);
        return errorResponse(500, 'INTERNAL_ERROR', 'Failed to bulk delete');
    }
}
