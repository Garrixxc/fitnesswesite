import { prisma } from '@/lib/prisma';
import ScrapeRunsList from './ScrapeRunsList';
import { requireAdminPage } from '@/lib/admin-page';

export default async function ScrapeRunsPage() {
    await requireAdminPage();
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    // Parallel fetch: runs, 24h stats, last success per scraper, pending count
    const [runs, recentRuns, pendingCount] = await Promise.all([
        prisma.scrapeRun.findMany({
            orderBy: { startedAt: 'desc' },
            take: 50,
            include: {
                _count: { select: { pendingChanges: true } },
            },
        }),
        prisma.scrapeRun.findMany({
            where: { startedAt: { gte: twentyFourHoursAgo } },
            select: { source: true, status: true, archivedCount: true, startedAt: true },
        }),
        prisma.pendingChange.count({ where: { status: 'PENDING' } }),
    ]);

    // Last successful run per scraper
    const scrapers = ['indiarunning', 'procam', 'runizen', 'bookmymarathon', 'bsfindia', 'triathlonbharath'];
    const lastSuccessPerScraper: Record<string, string | null> = {};
    for (const s of scrapers) {
        const last = await prisma.scrapeRun.findFirst({
            where: { source: s, status: 'SUCCESS' },
            orderBy: { startedAt: 'desc' },
            select: { startedAt: true },
        });
        lastSuccessPerScraper[s] = last?.startedAt.toISOString() ?? null;
    }

    const summary = {
        totalRuns24h:   recentRuns.length,
        abortedRuns24h: recentRuns.filter(r => r.status === 'ABORTED').length,
        archived24h:    recentRuns.reduce((sum, r) => sum + r.archivedCount, 0),
        pendingChanges: pendingCount,
        lastSuccessPerScraper,
    };

    return <ScrapeRunsList runs={JSON.parse(JSON.stringify(runs))} summary={summary} />;
}
