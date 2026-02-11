import { prisma } from '@/lib/prisma';
import AdminEventsList from './AdminEventsList';

export default async function AdminEventsPage() {
  const events = await prisma.event.findMany({
    select: {
      id: true,
      slug: true,
      title: true,
      sport: true,
      startDate: true,
      location: true,
      city: true,
      status: true,
      deletedAt: true,
      featured: true,
      description: true,
      _count: { select: { registrations: true } },
    } as any,
    orderBy: { createdAt: 'desc' },
  }) as any;

  return <AdminEventsList events={events} />;
}
