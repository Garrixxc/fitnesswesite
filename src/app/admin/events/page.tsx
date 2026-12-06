import { prisma } from '@/lib/prisma';
import AdminEventsList from './AdminEventsList';
import { requireAdminPage } from '@/lib/admin-page';

export default async function AdminEventsPage() {
  await requireAdminPage();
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
      source: true,
      coverImage: true,
      registrationMode: true,
      externalRegistrationUrl: true,
      _count: { select: { registrations: true, registrationTypes: true } },
    } as any,
    orderBy: { createdAt: 'desc' },
  }) as any;

  return <AdminEventsList events={events} />;
}
