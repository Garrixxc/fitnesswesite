import { prisma } from '@/lib/prisma';
import { HeroAthleteCult } from '@/components/athletecult/HeroAthleteCult';
import { StatsStrip } from '@/components/athletecult/StatsStrip';
import { FeaturedEventsSection } from '@/components/athletecult/FeaturedEventsSection';
import { ClubsAndExpertsSection } from '@/components/athletecult/ClubsAndExpertsSection';
import { WhyAthleteCult } from '@/components/athletecult/WhyAthleteCult';

export const revalidate = 60;

export default async function HomePage() {
  const [featuredEvents, upcomingEvents, clubs, experts] = await Promise.all([
    prisma.event.findMany({
      where: {
        published: true,
        featured: true,
        startDate: { gte: new Date() },
      },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        sport: true,
        startDate: true,
        location: true,
        city: true,
        coverImage: true,
        featured: true,
        rating: true,
        reviewCount: true,
        registrationTypes: {
          select: { id: true, name: true, price: true },
          orderBy: { price: 'asc' },
          take: 1,
        },
      },
      orderBy: { startDate: 'asc' },
      take: 6,
    }),
    prisma.event.findMany({
      where: {
        published: true,
        startDate: { gte: new Date() },
      },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        sport: true,
        startDate: true,
        location: true,
        city: true,
        coverImage: true,
        featured: true,
        rating: true,
        reviewCount: true,
        registrationTypes: {
          select: { id: true, name: true, price: true },
          orderBy: { price: 'asc' },
          take: 1,
        },
      },
      orderBy: { startDate: 'asc' },
      take: 6,
    }),
    prisma.club.findMany({
      select: { id: true, slug: true, name: true, location: true, logo: true },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
    prisma.expert.findMany({
      select: { id: true, name: true, title: true, image: true, specialties: true },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
  ]);

  const eventsToShow = featuredEvents.length > 0 ? featuredEvents : upcomingEvents;

  return (
    <main className="min-h-screen bg-white">
      <HeroAthleteCult />
      <StatsStrip />
      {eventsToShow.length > 0 && (
        <FeaturedEventsSection events={eventsToShow} showFilters />
      )}
      <ClubsAndExpertsSection clubs={clubs} experts={experts} />
      <WhyAthleteCult />
    </main>
  );
}
