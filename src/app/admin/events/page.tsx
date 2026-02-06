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
      published: true,
      featured: true,
      description: true,
      _count: { select: { registrations: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return <AdminEventsList events={events} />;
}
