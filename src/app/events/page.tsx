import { prisma } from '@/lib/prisma';
import { EventCard } from '@/components/EventCard';
import { SportFilter } from '@/components/SportFilter';
import { Sport } from '@prisma/client';
import { Search } from 'lucide-react';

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

  // Build filter conditions
  const where: any = {
    published: true,
  };

  if (sport && Object.values(Sport).includes(sport as Sport)) {
    where.sport = sport as Sport;
  }

  if (city) {
    where.city = {
      contains: city,
      mode: 'insensitive',
    };
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { location: { contains: search, mode: 'insensitive' } },
    ];
  }

  // Fetch events with registration types
  const events = await prisma.event.findMany({
    where,
    include: {
      registrationTypes: {
        orderBy: { price: 'asc' },
        take: 1,
      },
    },
    orderBy: [
      { featured: 'desc' },
      { startDate: 'asc' },
    ],
  });

  return (
    <div className="min-h-screen bg-brand-background text-white">
      {/* Hero Section */}
      <section className="relative isolate border-b border-white/10">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_30%_50%,rgba(15,118,110,0.15),transparent_50%)]" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_70%_50%,rgba(249,115,22,0.1),transparent_50%)]" />

        <div className="mx-auto max-w-7xl px-6 py-16">
          <h1 className="font-heading text-4xl font-extrabold md:text-5xl">
            Discover <span className="text-gradient-brand">Fitness Events</span>
          </h1>
          <p className="mt-3 text-lg text-text-muted">
            Find and register for running, cycling, swimming, and more across India
          </p>

          {/* Search Bar */}
          <form method="GET" className="mt-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                name="search"
                defaultValue={search}
                placeholder="Search events by name, location..."
                className="w-full rounded-xl border border-white/10 bg-white/5 py-4 pl-12 pr-4 text-white placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              />
            </div>
          </form>
        </div>
      </section>

      {/* Filters */}
      <section className="border-b border-white/10 bg-white/5 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-6">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-text-muted">Filter by Sport</h2>
          </div>
          <SportFilter />
        </div>
      </section>

      {/* Events Grid */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        {events.length === 0 ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="font-heading text-2xl font-bold">No events found</h3>
            <p className="mt-2 text-text-muted">
              Try adjusting your filters or search query
            </p>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-heading text-2xl font-bold">
                {events.length} {events.length === 1 ? 'Event' : 'Events'} Found
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  event={{
                    ...event,
                    registrationTypes: event.registrationTypes.map((rt) => ({
                      id: rt.id,
                      name: rt.name,
                      price: rt.price,
                    })),
                  }}
                />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
