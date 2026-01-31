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
    <div className="min-h-screen bg-[rgb(9,15,25)] text-white">
      {/* Hero Section */}
      <section className="relative isolate">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(1200px_600px_at_50%_-10%,rgba(99,91,255,.25),transparent_60%)]" />

        <div className="mx-auto max-w-7xl px-6 py-16">
          <h1 className="text-4xl font-extrabold md:text-5xl">
            Discover Fitness Events
          </h1>
          <p className="mt-3 text-lg text-white/70">
            Find and register for running, cycling, swimming, and more across India
          </p>

          {/* Search Bar */}
          <form method="GET" className="mt-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                name="search"
                defaultValue={search}
                placeholder="Search events by name, location..."
                className="w-full rounded-xl border border-white/10 bg-white/5 py-4 pl-12 pr-4 text-white placeholder:text-white/40 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
          </form>
        </div>
      </section>

      {/* Filters */}
      <section className="border-t border-white/10 bg-white/5 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-6">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-white/60">Filter by Sport</h2>
          </div>
          <SportFilter />
        </div>
      </section>

      {/* Events Grid */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        {events.length === 0 ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold">No events found</h3>
            <p className="mt-2 text-white/60">
              Try adjusting your filters or search query
            </p>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold">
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
