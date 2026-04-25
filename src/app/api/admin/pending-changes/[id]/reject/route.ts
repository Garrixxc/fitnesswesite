import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin, AuthError, errorResponse } from '@/lib/rbac';
import { logAdminAction } from '@/lib/audit';

export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/pending-changes/[id]/reject
 * Mark the pending change as REJECTED without modifying the Event.
 */
export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const { id } = await params;

        const change = await prisma.pendingChange.findUnique({
            where: { id },
            include: { event: { select: { id: true, title: true } } },
        });

        if (!change) {
            return errorResponse(404, 'NOT_FOUND', 'Pending change not found');
        }
        if (change.status !== 'PENDING') {
            return errorResponse(400, 'ALREADY_REVIEWED', `Change already ${change.status.toLowerCase()}`);
        }

        await prisma.pendingChange.update({
            where: { id },
            data: {
                status: 'REJECTED',
                reviewedAt: new Date(),
                reviewedBy: user.id,
            },
        });

        // Audit log
        void logAdminAction({
            adminUserId: user.id,
            action: 'pending_change.reject',
            entityType: 'PendingChange',
            entityId: id,
            before: { field: change.field, oldValue: change.oldValue, newValue: change.newValue },
            req,
        });

        return NextResponse.json({
            success: true,
            message: `Rejected: ${change.field} change on "${change.event.title}"`,
        });
    } catch (e: unknown) {
        if (e instanceof AuthError) return errorResponse(e.status, e.code, e.message);
        console.error('POST /api/admin/pending-changes/[id]/reject error:', e);
        return errorResponse(500, 'INTERNAL_ERROR', 'Failed to reject change');
    }
}
