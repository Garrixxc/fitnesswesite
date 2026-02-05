import { prisma } from '@/lib/prisma';
import { EventCardAthleteCult } from '@/components/athletecult/EventCardAthleteCult';
import { SportFilter } from '@/components/SportFilter';
import { Sport } from '@prisma/client';
import { Search } from 'lucide-react';
import type { EventForCard } from '@/components/athletecult/FeaturedEventsSection';

interface PageProps {
  searchParams: {
    sport?: string;
    city?: string;
    search?: string;
  };
}

export const revalidate = 60;

export default async function EventsPage({ searchParams }: PageProps) {
  const { sport, city, search } = searchParams;

  const where: {
    published: boolean;
    sport?: Sport;
    city?: { contains: string; mode: 'insensitive' };
    OR?: Array<{ title?: { contains: string; mode: 'insensitive' }; description?: { contains: string; mode: 'insensitive' }; location?: { contains: string; mode: 'insensitive' } }>;
  } = {
    published: true,
  };

  if (sport && Object.values(Sport).includes(sport as Sport)) {
    where.sport = sport as Sport;
  }

  if (city) {
    where.city = { contains: city, mode: 'insensitive' };
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { location: { contains: search, mode: 'insensitive' } },
    ];
  }

  const events = await prisma.event.findMany({
    where,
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
    orderBy: [
      { featured: 'desc' },
      { startDate: 'asc' },
    ],
  });

  const eventsForCard: EventForCard[] = events.map((e) => ({
    ...e,
    registrationTypes: e.registrationTypes ?? [],
  }));

  return (
    <div className="min-h-screen bg-white text-charcoal">
      <section className="border-b border-charcoal/10 bg-light-grey">
        <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
          <h1 className="text-3xl font-bold tracking-tight text-charcoal md:text-4xl lg:text-5xl">
            Discover <span className="font-handwriting text-4xl text-charcoal md:text-5xl">Events</span>
          </h1>
          <p className="mt-3 text-lg text-charcoal/70">
            Find and register for running, cycling, swimming, and more
          </p>

          <form method="GET" className="mt-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-charcoal/50" />
              <input
                type="text"
                name="search"
                defaultValue={search}
                placeholder="Search events by name, location..."
                className="input-field-ac w-full py-4 pl-12 pr-4"
              />
            </div>
          </form>
        </div>
      </section>

      <section className="border-b border-charcoal/10 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-6">
          <h2 className="mb-4 text-sm font-semibold text-charcoal/70">Filter by Sport</h2>
          <SportFilter />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        {eventsForCard.length === 0 ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
            <div className="mb-4 text-6xl">🔍</div>
            <h3 className="text-2xl font-bold text-charcoal">No events found</h3>
            <p className="mt-2 text-charcoal/70">
              Try adjusting your filters or search query
            </p>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-charcoal">
                {eventsForCard.length} {eventsForCard.length === 1 ? 'Event' : 'Events'} Found
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {eventsForCard.map((event) => (
                <EventCardAthleteCult key={event.id} event={event} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
