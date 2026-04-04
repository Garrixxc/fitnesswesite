'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { EventCardAthleteCult } from './EventCardAthleteCult';
import type { Sport } from '@/generated/client';

export type EventForCard = {
  id: string;
  slug: string;
  title: string;
  description: string;
  sport: Sport;
  startDate: Date;
  location: string;
  city?: string | null;
  coverImage?: string | null;
  featured: boolean;
  rating?: number | null;
  reviewCount: number;
  registrationTypes?: { id: string; name: string; price: number }[];
};

type Props = {
  events: EventForCard[];
  showFilters?: boolean;
};

export function FeaturedEventsSection({ events, showFilters = true }: Props) {
  return (
    <section className="bg-white py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-charcoal md:text-4xl">
              Featured Events
            </h2>
            <p className="mt-2 text-charcoal/70">
              Hand-picked events you don&apos;t want to miss
            </p>
          </div>
          <Link
            href="/events?featured=true"
            className="inline-flex items-center gap-2 text-sm font-semibold text-charcoal transition-colors hover:text-charcoal/80"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>

        {showFilters && (
          <motion.div
            className="mb-8 flex flex-wrap gap-3"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <span className="text-sm text-charcoal/60">Filters:</span>
            <Link
              href="/events"
              className="rounded-full border border-charcoal/15 bg-white px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-light-grey"
            >
              All
            </Link>
            <Link
              href="/events?sport=RUN"
              className="rounded-full border border-charcoal/15 bg-white px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-light-grey"
            >
              Running
            </Link>
            <Link
              href="/events?sport=CYCLING"
              className="rounded-full border border-charcoal/15 bg-white px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-light-grey"
            >
              Cycling
            </Link>
            <Link
              href="/events?sport=SWIM"
              className="rounded-full border border-charcoal/15 bg-white px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-light-grey"
            >
              Swimming
            </Link>
            <Link
              href="/events?sport=TRIATHLON"
              className="rounded-full border border-charcoal/15 bg-white px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-light-grey"
            >
              Triathlon
            </Link>
          </motion.div>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event, i) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            >
              <EventCardAthleteCult
                event={{
                  ...event,
                  registrationTypes: event.registrationTypes ?? [],
                }}
              />
            </motion.div>
          ))}
        </div>

        <motion.div
          className="mt-10 text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <Link href="/events" className="btn-outline-ac">
            View All Events
            <ArrowRight className="h-5 w-5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
