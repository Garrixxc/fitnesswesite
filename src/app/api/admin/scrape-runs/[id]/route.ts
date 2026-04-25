import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin, AuthError, errorResponse } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/scrape-runs/[id]
 * Single run detail with full log, staging rows, and pending changes.
 */
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const { id } = await params;

        const run = await prisma.scrapeRun.findUnique({
            where: { id },
            include: {
                staging: {
                    select: { id: true, sourceId: true, source: true, contentHash: true, createdAt: true },
                    orderBy: { createdAt: 'asc' },
                },
                pendingChanges: {
                    include: {
                        event: { select: { id: true, title: true, slug: true } },
                    },
                    orderBy: { detectedAt: 'desc' },
                },
            },
        });

        if (!run) {
            return errorResponse(404, 'NOT_FOUND', 'Scrape run not found');
        }

        return NextResponse.json({ run });
    } catch (e: unknown) {
        if (e instanceof AuthError) return errorResponse(e.status, e.code, e.message);
        console.error('GET /api/admin/scrape-runs/[id] error:', e);
        return errorResponse(500, 'INTERNAL_ERROR', 'Failed to fetch scrape run');
    }
}
