'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MapPin, X, ExternalLink, Clock } from 'lucide-react';
import { SPORT_LABELS, SPORT_COLORS } from '@/lib/events-constants';
import type { CalendarEvent } from './EventCalendar';

interface EventsListDrawerProps {
  date: Date | null;
  events: CalendarEvent[];
  onClose: () => void;
  loading?: boolean;
}

const SPORT_ICONS: Record<string, string> = {
  RUN: '🏃',
  CYCLING: '🚴',
  SWIM: '🏊',
  TRIATHLON: '🏊',
  TREK: '🥾',
  OTHER: '🎯',
};

const SPORT_HEX: Record<string, string> = {
  RUN: '#0d9488',
  CYCLING: '#ea580c',
  SWIM: '#2563eb',
  TRIATHLON: '#7c3aed',
  TREK: '#16a34a',
  OTHER: '#64748b',
};

function EventTimelineCard({ event }: { event: CalendarEvent }) {
  const imgs = [event.coverImage, ...(event.images || [])].filter(Boolean).slice(0, 2) as string[];
  const sportHex = SPORT_HEX[event.sport] ?? '#64748b';
  const startTime = new Date(event.startDate).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <li className="relative flex gap-4">
      <div
        className="absolute left-[19px] top-10 bottom-0 w-0.5 bg-charcoal/10"
        aria-hidden
      />
      <div
        className="relative z-10 mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg shadow-sm"
        style={{ backgroundColor: sportHex, color: 'white' }}
      >
        {SPORT_ICONS[event.sport] ?? '🎯'}
      </div>
      <div className="min-w-0 flex-1 rounded-3xl border border-charcoal/10 bg-white p-4 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.06)] transition-shadow hover:shadow-[0_8px_30px_-6px_rgba(0,0,0,0.1)]">
        {imgs.length > 0 && (
          <div className="mb-4 flex gap-2 overflow-hidden rounded-2xl">
            {imgs.map((src, i) => (
              <div key={i} className="relative h-32 flex-1 overflow-hidden rounded-xl bg-light-grey">
                <Image
                  src={src}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, 200px"
                />
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
            style={{ backgroundColor: sportHex }}
          >
            {SPORT_LABELS[event.sport]}
          </span>
          {event.registrationTypes.slice(0, 3).map((rt) => (
            <span
              key={rt.id}
              className="rounded-full bg-light-grey px-2.5 py-0.5 text-xs font-medium text-charcoal/80"
            >
              {rt.name}
              {rt.price > 0 ? ` · ₹${rt.price}` : ' · Free'}
            </span>
          ))}
        </div>
        <h4 className="mt-2 font-semibold text-charcoal line-clamp-2">{event.title}</h4>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-charcoal/60">
          {event.city && (
            <span className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {event.city}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {startTime}
          </span>
        </div>
        <div className="mt-4 flex gap-2">
          <Link
            href={`/events/${event.slug}`}
            className="rounded-xl border border-charcoal/20 bg-white px-4 py-2.5 text-sm font-semibold text-charcoal hover:bg-light-grey"
          >
            View details
          </Link>
          {event.externalRegistrationUrl && (
            <a
              href={event.externalRegistrationUrl.startsWith('http') ? event.externalRegistrationUrl : `https://${event.externalRegistrationUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-charcoal px-4 py-2.5 text-sm font-semibold text-white hover:bg-charcoal/90"
            >
              Register
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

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
          className="rounded-3xl border border-charcoal/10 bg-light-grey/30 p-6 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.08)]"
        >
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2 text-charcoal/80">
              <Calendar className="h-5 w-5" />
              <span className="font-semibold">{dateLabel}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-charcoal/60 transition-colors hover:bg-white hover:text-charcoal"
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
            <ul className="space-y-6">
              {events.map((event, i) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <EventTimelineCard event={event} />
                </motion.div>
              ))}
            </ul>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
