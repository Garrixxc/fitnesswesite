import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin, AuthError, errorResponse } from '@/lib/rbac';
import type { Prisma } from '@/generated/client';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/pending-changes
 * List pending changes with event info.
 *
 * Query params:
 *   status  — filter by status (default: "PENDING")
 *   page    — 1-indexed (default 1)
 *   limit   — items per page (default 50, max 100)
 */
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const { searchParams } = new URL(req.url);
        const page   = Math.max(1, parseInt(searchParams.get('page') || '1'));
        const limit  = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50')));
        const skip   = (page - 1) * limit;
        const status = searchParams.get('status') || 'PENDING';

        const where: Prisma.PendingChangeWhereInput = {};
        if (status !== 'all') {
            where.status = status as any;
        }

        const [changes, total] = await Promise.all([
            prisma.pendingChange.findMany({
                where,
                include: {
                    event: { select: { id: true, title: true, slug: true } },
                    run:   { select: { id: true, source: true, startedAt: true } },
                },
                orderBy: { detectedAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.pendingChange.count({ where }),
        ]);

        return NextResponse.json({
            changes,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (e: unknown) {
        if (e instanceof AuthError) return errorResponse(e.status, e.code, e.message);
        console.error('GET /api/admin/pending-changes error:', e);
        return errorResponse(500, 'INTERNAL_ERROR', 'Failed to fetch pending changes');
    }
}
