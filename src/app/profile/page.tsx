import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { ProfilePageClient } from './ProfilePageClient';

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect('/signin?callbackUrl=/profile');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      registrations: {
        include: {
          event: true,
          registrationOption: true,
          payment: true,
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!user) {
    redirect('/signin');
  }

  const confirmedRegistrations = user.registrations.filter((r) => r.status === 'CONFIRMED');
  const totalEvents = confirmedRegistrations.length;
  const upcomingEvents = confirmedRegistrations.filter(
    (r) => new Date(r.event.startDate) > new Date(),
  ).length;
  const completedEvents = confirmedRegistrations.filter(
    (r) => new Date(r.event.startDate) <= new Date(),
  ).length;

  const totalSpent = confirmedRegistrations
    .filter((r) => r.payment && r.payment.status === 'COMPLETED')
    .reduce((sum: number, r: any) => sum + (r.payment?.amount || 0), 0);

  const upcomingRegistrations = user.registrations.filter(
    (r) => r.status === 'CONFIRMED' && new Date(r.event.startDate) > new Date(),
  );
  const pastRegistrations = user.registrations.filter(
    (r) => r.status === 'CONFIRMED' && new Date(r.event.startDate) <= new Date(),
  );

  return (
    <ProfilePageClient
      user={{
        name: user.name,
        email: user.email!,
        image: user.image,
        city: user.city,
        state: user.state,
      }}
      totalEvents={totalEvents}
      upcomingEvents={upcomingEvents}
      completedEvents={completedEvents}
      totalSpent={totalSpent}
      upcomingRegistrations={upcomingRegistrations}
      pastRegistrations={pastRegistrations}
    />
  );
}
