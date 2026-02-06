import { prisma } from '@/lib/prisma';
import AdminEventsList from './AdminEventsList';

export default async function AdminEventsPage() {
  const events = await prisma.event.findMany({
    include: {
      _count: { select: { registrations: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return <AdminEventsList events={events} />;
}
