import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin, AuthError, errorResponse } from '@/lib/rbac';
import { logAdminAction } from '@/lib/audit';

export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/pending-changes/[id]/approve
 * Apply the pending change to the Event and mark as APPROVED.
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

        // Apply the change to the Event
        const updateData: Record<string, unknown> = {};
        if (change.field === 'startDate') {
            updateData.startDate = new Date(change.newValue as string);
        } else if (change.field === 'externalRegistrationUrl') {
            updateData.externalRegistrationUrl = change.newValue as string;
        } else if (change.field === 'price') {
            // Price fields would need to be mapped to the correct field on Event
            updateData[change.field] = change.newValue;
        }

        await prisma.$transaction([
            prisma.event.update({
                where: { id: change.eventId },
                data: updateData,
            }),
            prisma.pendingChange.update({
                where: { id },
                data: {
                    status: 'APPROVED',
                    reviewedAt: new Date(),
                    reviewedBy: user.id,
                },
            }),
        ]);

        // Audit log
        void logAdminAction({
            adminUserId: user.id,
            action: 'pending_change.approve',
            entityType: 'PendingChange',
            entityId: id,
            before: { field: change.field, value: change.oldValue },
            after: { field: change.field, value: change.newValue },
            req,
        });

        return NextResponse.json({
            success: true,
            message: `Approved: ${change.field} updated on "${change.event.title}"`,
        });
    } catch (e: unknown) {
        if (e instanceof AuthError) return errorResponse(e.status, e.code, e.message);
        console.error('POST /api/admin/pending-changes/[id]/approve error:', e);
        return errorResponse(500, 'INTERNAL_ERROR', 'Failed to approve change');
    }
}
