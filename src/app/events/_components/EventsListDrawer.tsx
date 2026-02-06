'use client';

import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MapPin, X } from 'lucide-react';
import { SPORT_LABELS } from '@/lib/events-constants';
import type { CalendarEvent } from './EventCalendar';

interface EventsListDrawerProps {
  date: Date | null;
  events: CalendarEvent[];
  onClose: () => void;
  loading?: boolean;
}

const sportIcons: Record<string, string> = {
  RUN: '🏃',
  CYCLING: '🚴',
  SWIM: '🏊',
  TRIATHLON: '🏊',
  TREK: '🥾',
  OTHER: '🎯',
};

export function EventsListDrawer({ date, events, onClose, loading }: EventsListDrawerProps) {
  const dateLabel = date
    ? date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : '';

  return (
    <AnimatePresence>
      {date && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.25 }}
          className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.08)]"
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-charcoal/70">
              <Calendar className="h-5 w-5" />
              <span className="font-medium">{dateLabel}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-charcoal/60 transition-colors hover:bg-light-grey hover:text-charcoal"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {loading ? (
            <div className="flex min-h-[120px] items-center justify-center py-8">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-charcoal/20 border-t-charcoal" />
            </div>
          ) : events.length === 0 ? (
            <p className="py-8 text-center text-charcoal/60">No events on this day. Try another date.</p>
          ) : (
            <ul className="space-y-3">
              {events.map((event) => (
                <li key={event.id}>
                  <Link
                    href={`/events/${event.slug}`}
                    className="flex gap-4 rounded-2xl border border-charcoal/10 bg-light-grey/50 p-4 transition-all hover:border-charcoal/20 hover:bg-warm-beige/30"
                  >
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">
                      {sportIcons[event.sport] ?? '🎯'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-semibold text-charcoal line-clamp-1">{event.title}</h4>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-charcoal/60">
                        <span>{SPORT_LABELS[event.sport]}</span>
                        {event.city && (
                          <>
                            <span>·</span>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              {event.city}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {event.registrationTypes.slice(0, 3).map((rt) => (
                          <span
                            key={rt.id}
                            className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-charcoal/80 shadow-sm"
                          >
                            {rt.name}
                            {rt.price > 0 ? ` · ₹${rt.price}` : ' · Free'}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
