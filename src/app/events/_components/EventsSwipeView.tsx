'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Clock, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { SPORT_LABELS } from '@/lib/events-constants';
import type { CalendarEvent } from './EventCalendar';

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

interface EventsSwipeViewProps {
  events: CalendarEvent[];
  onClose: () => void;
}

export function EventsSwipeView({ events, onClose }: EventsSwipeViewProps) {
  const [index, setIndex] = useState(0);
  const dragY = useRef(0);

  if (events.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-3xl bg-light-grey/50 p-8">
        <p className="text-charcoal/60">No events to swipe. Pick a date with events.</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 rounded-full bg-charcoal px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to calendar
        </button>
      </div>
    );
  }

  const event = events[Math.min(index, events.length - 1)];
  const imgs = [event.coverImage, ...(event.images || [])].filter(Boolean).slice(0, 2) as string[];
  const sportHex = SPORT_HEX[event.sport] ?? '#64748b';
  const startTime = new Date(event.startDate).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const goPrev = () => setIndex((i) => Math.max(0, i - 1));
  const goNext = () => setIndex((i) => Math.min(events.length - 1, i + 1));

  return (
    <div className="relative flex min-h-[70vh] flex-col overflow-hidden rounded-3xl bg-white shadow-[0_4px_24px_-4px_rgba(0,0,0,0.08)]">
      <div className="absolute right-4 top-4 z-10">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-charcoal shadow-md backdrop-blur-sm"
        >
          Exit
        </button>
      </div>

      <div
        className="relative flex-1 touch-pan-y"
        onTouchStart={(e) => { dragY.current = e.touches[0].clientY; }}
        onTouchEnd={(e) => {
          const dy = e.changedTouches[0].clientY - dragY.current;
          if (dy > 40) goPrev();
          else if (dy < -40) goNext();
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={event.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            className="flex h-full flex-col p-6"
          >
            {imgs.length > 0 ? (
              <div className="relative mb-6 flex aspect-[4/3] w-full overflow-hidden rounded-2xl bg-light-grey">
                <Image
                  src={imgs[0]}
                  alt={event.title}
                  fill
                  className="object-cover"
                  sizes="100vw"
                  priority
                />
              </div>
            ) : (
              <div
                className="mb-6 flex aspect-[4/3] w-full items-center justify-center rounded-2xl text-6xl"
                style={{ backgroundColor: sportHex, color: 'white' }}
              >
                {SPORT_ICONS[event.sport] ?? '🎯'}
              </div>
            )}

            <div
              className="mb-3 inline-flex w-fit rounded-full px-3 py-1 text-sm font-semibold text-white"
              style={{ backgroundColor: sportHex }}
            >
              {SPORT_LABELS[event.sport]}
            </div>
            <h2 className="text-2xl font-bold text-charcoal md:text-3xl">{event.title}</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {event.registrationTypes.slice(0, 4).map((rt) => (
                <span
                  key={rt.id}
                  className="rounded-full bg-light-grey px-3 py-1 text-sm font-medium text-charcoal/80"
                >
                  {rt.name}
                  {rt.price > 0 ? ` · ₹${rt.price}` : ' · Free'}
                </span>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-charcoal/70">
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

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/events/${event.slug}`}
                className="rounded-xl border-2 border-charcoal bg-white px-5 py-3 font-semibold text-charcoal hover:bg-light-grey"
              >
                View details
              </Link>
              {event.externalRegistrationUrl && (
                <a
                  href={event.externalRegistrationUrl.startsWith('http') ? event.externalRegistrationUrl : `https://${event.externalRegistrationUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-charcoal px-5 py-3 font-semibold text-white hover:bg-charcoal/90"
                >
                  Register
                  <ExternalLink className="h-5 w-5" />
                </a>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between border-t border-charcoal/10 bg-light-grey/50 px-6 py-4">
        <button
          type="button"
          onClick={goPrev}
          disabled={index === 0}
          className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-charcoal shadow-sm disabled:opacity-40"
        >
          <ChevronUp className="h-5 w-5 rotate-90" />
          Prev
        </button>
        <span className="text-sm font-medium text-charcoal/70">
          {index + 1} / {events.length}
        </span>
        <button
          type="button"
          onClick={goNext}
          disabled={index >= events.length - 1}
          className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-charcoal shadow-sm disabled:opacity-40"
        >
          Next
          <ChevronDown className="h-5 w-5 -rotate-90" />
        </button>
      </div>
    </div>
  );
}
