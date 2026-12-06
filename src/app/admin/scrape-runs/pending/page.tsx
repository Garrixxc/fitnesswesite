import { prisma } from '@/lib/prisma';
import PendingChangesList from './PendingChangesList';
import { requireAdminPage } from '@/lib/admin-page';

export default async function PendingChangesPage() {
    await requireAdminPage();
    const changes = await prisma.pendingChange.findMany({
        where: { status: 'PENDING' },
        include: {
            event: { select: { id: true, title: true, slug: true } },
            run:   { select: { id: true, source: true, startedAt: true } },
        },
        orderBy: { detectedAt: 'desc' },
    });

    return <PendingChangesList changes={JSON.parse(JSON.stringify(changes))} />;
}
