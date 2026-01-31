import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { EventCard } from '@/components/EventCard';
import { Sport } from '@prisma/client';
import { ArrowRight, Calendar, TrendingUp, Users } from 'lucide-react';

const sportIcons = [
  { sport: Sport.RUN, icon: '🏃', label: 'Running', color: 'from-orange-500 to-red-500' },
  { sport: Sport.CYCLING, icon: '🚴', label: 'Cycling', color: 'from-blue-500 to-cyan-500' },
  { sport: Sport.SWIM, icon: '🏊', label: 'Swimming', color: 'from-cyan-500 to-teal-500' },
  { sport: Sport.TRIATHLON, icon: '🏊🚴🏃', label: 'Triathlon', color: 'from-purple-500 to-pink-500' },
  { sport: Sport.TREK, icon: '🥾', label: 'Trekking', color: 'from-green-500 to-emerald-500' },
  { sport: Sport.OTHER, icon: '🎯', label: 'Other', color: 'from-gray-500 to-slate-500' },
];

export default async function HomePage() {
  // Fetch featured events
  const featuredEvents = await prisma.event.findMany({
    where: {
      published: true,
      featured: true,
      startDate: {
        gte: new Date(),
      },
    },
    include: {
      registrationTypes: {
        orderBy: { price: 'asc' },
        take: 1,
      },
    },
    orderBy: { startDate: 'asc' },
    take: 6,
  });

  // Fetch upcoming events
  const upcomingEvents = await prisma.event.findMany({
    where: {
      published: true,
      startDate: {
        gte: new Date(),
      },
    },
    include: {
      registrationTypes: {
        orderBy: { price: 'asc' },
        take: 1,
      },
    },
    orderBy: { startDate: 'asc' },
    take: 6,
  });

  return (
    <main className="min-h-screen bg-[rgb(9,15,25)] text-white">
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        {/* Gradient background */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(1200px_600px_at_-10%_-10%,rgba(99,91,255,.25),transparent_60%),radial-gradient(1200px_600px_at_110%_20%,rgba(51,230,166,.18),transparent_60%)]" />

        <div className="mx-auto max-w-7xl px-6 py-20 md:py-28">
          <div className="text-center">
            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white/85 backdrop-blur">
              <TrendingUp className="mr-2 h-4 w-4" />
              India's Premier Fitness Event Platform
            </span>

            <h1 className="mt-6 text-5xl font-extrabold leading-tight md:text-7xl">
              Fuel Your Performance.
              <br />
              <span className="bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">
                Every Step of the Way.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-white/70">
              Discover and register for running, cycling, swimming, and triathlon events across India.
              Join thousands of athletes in their fitness journey.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/events"
                className="group flex items-center gap-2 rounded-xl bg-indigo-500 px-8 py-4 text-lg font-semibold text-white transition-all hover:bg-indigo-400 hover:shadow-lg hover:shadow-indigo-500/50"
              >
                Browse Events
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/about"
                className="rounded-xl border border-white/15 bg-white/5 px-8 py-4 text-lg font-semibold text-white transition-all hover:bg-white/10"
              >
                Learn More
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-16 grid grid-cols-3 gap-8 border-t border-white/10 pt-8">
              <div>
                <div className="text-4xl font-bold text-indigo-400">500+</div>
                <div className="mt-1 text-sm text-white/60">Events Listed</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-emerald-400">50K+</div>
                <div className="mt-1 text-sm text-white/60">Registrations</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-orange-400">100+</div>
                <div className="mt-1 text-sm text-white/60">Cities</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SPORT CATEGORIES */}
      <section className="border-t border-white/10 bg-white/5 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold">Choose Your Sport</h2>
            <p className="mt-2 text-white/60">Find events tailored to your passion</p>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {sportIcons.map((item) => (
              <Link
                key={item.sport}
                href={`/events?sport=${item.sport}`}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/50 to-slate-900/50 p-6 text-center transition-all hover:border-white/20 hover:shadow-xl hover:shadow-indigo-500/10"
              >
                <div className={`absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity group-hover:opacity-20 ${item.color}`} />
                <div className="relative">
                  <div className="text-4xl mb-3">{item.icon}</div>
                  <div className="font-semibold">{item.label}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED EVENTS */}
      {featuredEvents.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-bold">Featured Events</h2>
              <p className="mt-2 text-white/60">Hand-picked events you don't want to miss</p>
            </div>
            <Link
              href="/events?featured=true"
              className="hidden text-sm font-semibold text-indigo-400 hover:text-indigo-300 md:block"
            >
              View all →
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
        </section>
      )}

      {/* UPCOMING EVENTS */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold">Upcoming Events</h2>
            <p className="mt-2 text-white/60">Register before spots fill up</p>
          </div>
          <Link
            href="/events"
            className="hidden text-sm font-semibold text-indigo-400 hover:text-indigo-300 md:block"
          >
            View all →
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

        <div className="mt-8 text-center">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white transition-all hover:bg-white/10"
          >
            View All Events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-t border-white/10 bg-white/5 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold">How It Works</h2>
            <p className="mt-2 text-white/60">Get started in 3 simple steps</p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-2xl font-bold">
                1
              </div>
              <h3 className="mt-4 text-xl font-bold">Browse Events</h3>
              <p className="mt-2 text-white/60">
                Discover events by sport, location, or date. Filter to find the perfect match.
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-2xl font-bold">
                2
              </div>
              <h3 className="mt-4 text-xl font-bold">Register & Pay</h3>
              <p className="mt-2 text-white/60">
                Choose your distance, fill in your details, and complete secure payment.
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-red-500 text-2xl font-bold">
                3
              </div>
              <h3 className="mt-4 text-xl font-bold">Show Up & Perform</h3>
              <p className="mt-2 text-white/60">
                Receive your confirmation, collect your bib, and crush your goals!
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
