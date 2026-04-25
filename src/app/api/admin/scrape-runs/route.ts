import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin, AuthError, errorResponse } from '@/lib/rbac';
import type { Prisma } from '@/generated/client';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/scrape-runs
 * List scrape runs with filters + 24h summary stats.
 *
 * Query params:
 *   scraper  — comma-separated scraper keys (e.g. "procam,runizen")
 *   status   — comma-separated statuses (e.g. "SUCCESS,ABORTED")
 *   from     — ISO date string for start range
 *   to       — ISO date string for end range
 *   page     — 1-indexed page number (default 1)
 *   limit    — items per page (default 50, max 100)
 */
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const { searchParams } = new URL(req.url);
        const page    = Math.max(1, parseInt(searchParams.get('page') || '1'));
        const limit   = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50')));
        const skip    = (page - 1) * limit;

        // Build where clause
        const where: Prisma.ScrapeRunWhereInput = {};

        const scraperParam = searchParams.get('scraper');
        if (scraperParam) {
            where.source = { in: scraperParam.split(',').map(s => s.trim()) };
        }

        const statusParam = searchParams.get('status');
        if (statusParam) {
            where.status = { in: statusParam.split(',').map(s => s.trim()) as any[] };
        }

        const from = searchParams.get('from');
        const to   = searchParams.get('to');
        if (from || to) {
            where.startedAt = {};
            if (from) (where.startedAt as Prisma.DateTimeFilter).gte = new Date(from);
            if (to)   (where.startedAt as Prisma.DateTimeFilter).lte = new Date(to);
        }

        // Fetch runs + count
        const [runs, total] = await Promise.all([
            prisma.scrapeRun.findMany({
                where,
                orderBy: { startedAt: 'desc' },
                skip,
                take: limit,
                include: {
                    _count: { select: { pendingChanges: true } },
                },
            }),
            prisma.scrapeRun.count({ where }),
        ]);

        // 24h summary stats
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const [recentRuns, pendingCount] = await Promise.all([
            prisma.scrapeRun.findMany({
                where: { startedAt: { gte: twentyFourHoursAgo } },
                select: {
                    source: true,
                    status: true,
                    archivedCount: true,
                    startedAt: true,
                },
            }),
            prisma.pendingChange.count({ where: { status: 'PENDING' } }),
        ]);

        const totalRuns24h   = recentRuns.length;
        const abortedRuns24h = recentRuns.filter(r => r.status === 'ABORTED').length;
        const archived24h    = recentRuns.reduce((sum, r) => sum + r.archivedCount, 0);

        // Last successful run per scraper
        const allScrapers = ['indiarunning', 'procam', 'runizen', 'bookmymarathon', 'bsfindia', 'triathlonbharath'];
        const lastSuccessPerScraper: Record<string, string | null> = {};
        for (const s of allScrapers) {
            const lastSuccess = await prisma.scrapeRun.findFirst({
                where: { source: s, status: 'SUCCESS' },
                orderBy: { startedAt: 'desc' },
                select: { startedAt: true },
            });
            lastSuccessPerScraper[s] = lastSuccess?.startedAt.toISOString() ?? null;
        }

        return NextResponse.json({
            runs,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
            summary: {
                totalRuns24h,
                abortedRuns24h,
                archived24h,
                pendingChanges: pendingCount,
                lastSuccessPerScraper,
            },
        });
    } catch (e: unknown) {
        if (e instanceof AuthError) return errorResponse(e.status, e.code, e.message);
        console.error('GET /api/admin/scrape-runs error:', e);
        return errorResponse(500, 'INTERNAL_ERROR', 'Failed to fetch scrape runs');
    }
}
