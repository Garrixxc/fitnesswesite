import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { EventCard } from '@/components/EventCard';
import { Hero } from '@/components/Hero';
import { Categories } from '@/components/Categories';
import { HowItWorks } from '@/components/HowItWorks';
import { ArrowRight } from 'lucide-react';

export const revalidate = 60; // Revalidate every 60 seconds

export default async function HomePage() {
  // Fetch featured events with optimized query
  const featuredEvents = await prisma.event.findMany({
    where: {
      published: true,
      featured: true,
      startDate: {
        gte: new Date(),
      },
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
        select: {
          id: true,
          name: true,
          price: true,
        },
        orderBy: { price: 'asc' },
        take: 1,
      },
    },
    orderBy: { startDate: 'asc' },
    take: 6,
  });

  // Fetch upcoming events with optimized query
  const upcomingEvents = await prisma.event.findMany({
    where: {
      published: true,
      startDate: {
        gte: new Date(),
      },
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
        select: {
          id: true,
          name: true,
          price: true,
        },
        orderBy: { price: 'asc' },
        take: 1,
      },
    },
    orderBy: { startDate: 'asc' },
    take: 6,
  });

  return (
    <main className="min-h-screen bg-[#020617] text-white">
      {/* Hero Section */}
      <Hero />

      {/* Sport Categories */}
      <Categories />

      {/* Featured Events */}
      {featuredEvents.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-20">
          <div className="mb-12 flex items-end justify-between">
            <div>
              <h2 className="font-heading text-4xl font-bold text-white md:text-5xl">
                Featured Events
              </h2>
              <p className="mt-3 text-lg text-[#9CA3AF]">
                Hand-picked events you don't want to miss
              </p>
            </div>
            <Link
              href="/events?featured=true"
              className="hidden items-center gap-2 text-sm font-semibold text-primary-300 transition-colors hover:text-primary-400 md:flex"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredEvents.map((event) => (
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

          <div className="mt-8 text-center md:hidden">
            <Link href="/events?featured=true" className="btn-outline">
              View All Featured Events
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}

      {/* Upcoming Events */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 flex items-end justify-between">
          <div>
            <h2 className="font-heading text-4xl font-bold text-white md:text-5xl">
              Upcoming Events
            </h2>
            <p className="mt-3 text-lg text-[#9CA3AF]">
              Register before spots fill up
            </p>
          </div>
          <Link
            href="/events"
            className="hidden items-center gap-2 text-sm font-semibold text-primary-300 transition-colors hover:text-primary-400 md:flex"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {upcomingEvents.slice(0, 6).map((event) => (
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

        <div className="mt-12 text-center">
          <Link href="/events" className="btn-primary">
            View All Events
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <HowItWorks />

      {/* CTA Section */}
      <section className="relative overflow-hidden border-t border-white/10">
        <div className="absolute inset-0 bg-gradient-radial opacity-50" />
        <div className="relative mx-auto max-w-4xl px-6 py-20 text-center">
          <h2 className="font-heading text-4xl font-bold text-white md:text-5xl">
            Ready to Start Your Journey?
          </h2>
          <p className="mt-4 text-lg text-[#9CA3AF]">
            Join thousands of athletes who trust FitnessHub for their event registrations.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/events" className="btn-primary">
              Browse Events
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/about" className="btn-outline">
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
