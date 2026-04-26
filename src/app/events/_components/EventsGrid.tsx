'use client';

import { motion } from 'framer-motion';
import { EventCard, type EventCardData } from './EventCard';

interface EventsGridProps {
  events: EventCardData[];
  loading?: boolean;
}

export function EventsGrid({ events, loading }: EventsGridProps) {
  if (loading) {
    return (
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-[4/5] rounded-xl bg-warm-beige/60" />
            <div className="mt-4 space-y-2">
              <div className="h-3 w-1/2 rounded bg-charcoal/10" />
              <div className="h-5 w-4/5 rounded bg-charcoal/10" />
              <div className="mt-3 flex justify-between border-t border-charcoal/10 pt-3">
                <div className="h-4 w-20 rounded bg-charcoal/10" />
                <div className="h-4 w-12 rounded bg-charcoal/10" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="rounded-3xl border border-charcoal/10 bg-light-grey/50 px-8 py-16 text-center"
      >
        <p className="text-charcoal/70">No events match your filters.</p>
        <p className="mt-1 text-sm text-charcoal/50">Try a different date or clear filters.</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
      initial="hidden"
      animate="visible"
      variants={{
        visible: {
          transition: { staggerChildren: 0.06 },
        },
        hidden: {},
      }}
    >
      {events.map((event, i) => (
        <EventCard key={event.id} event={event} index={i} />
      ))}
    </motion.div>
  );
}
