import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import ScrapeRunDetail from './ScrapeRunDetail';
import { requireAdminPage } from '@/lib/admin-page';

export default async function ScrapeRunDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    await requireAdminPage();
    const { id } = await params;

    const run = await prisma.scrapeRun.findUnique({
        where: { id },
        include: {
            staging: {
                select: { id: true, sourceId: true, contentHash: true, createdAt: true },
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

    if (!run) notFound();

    return <ScrapeRunDetail run={JSON.parse(JSON.stringify(run))} />;
}
