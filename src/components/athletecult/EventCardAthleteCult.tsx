'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import type { Sport } from '@/generated/client';
import type { EventForCard } from './FeaturedEventsSection';

const SPORT_LABELS: Record<Sport, string> = {
  RUN:       'Running',
  CYCLING:   'Cycling',
  SWIM:      'Swimming',
  TRIATHLON: 'Triathlon',
  TREK:      'Trekking',
  CRICKET:   'Cricket',
  OTHER:     'Other',
};

const SPORT_TINT: Record<Sport, string> = {
  RUN:       '#F2EDE6',
  CYCLING:   '#E6EBE7',
  SWIM:      '#E4EAEC',
  TRIATHLON: '#1A1A1A',
  TREK:      '#ECE6D9',
  CRICKET:   '#E3E7F0',
  OTHER:     '#EEECE8',
};

/**
 * Hybrid card — typographic date stamp over a softened poster backdrop.
 * Mirrors `src/app/events/_components/EventCard.tsx` so the homepage and
 * the events listing speak the same visual language.
 */
export function EventCardAthleteCult({ event }: { event: EventForCard }) {
  const cover = event.coverImage ?? null;
  const date  = new Date(event.startDate);

  const realPrices = (event.registrationTypes ?? []).map(rt => rt.price).filter(p => p > 0);
  const minPrice   = realPrices.length > 0 ? Math.min(...realPrices) : null;

  const dayShort   = date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'Asia/Kolkata' }).toUpperCase();
  const dayNumber  = Number(date.toLocaleDateString('en-US', { day: 'numeric', timeZone: 'Asia/Kolkata' }));
  const monthShort = date.toLocaleDateString('en-US', { month: 'short', timeZone: 'Asia/Kolkata' }).toUpperCase();
  const cityLabel  = (event.city ?? event.location ?? 'INDIA').toUpperCase();

  const tint   = SPORT_TINT[event.sport] ?? SPORT_TINT.OTHER;
  const isDark = event.sport === 'TRIATHLON';
  const fg     = isDark ? '#FFFFFF' : '#111111';

  return (
    <Link href={`/events/${event.slug}`} className="group block h-full">
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-xl"
        style={{ backgroundColor: tint, color: fg }}
      >
        {cover && (
          <Image
            src={cover}
            alt={event.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className={
              'object-cover transition-all duration-[800ms] ease-out ' +
              'group-hover:opacity-100 group-hover:blur-0 group-hover:scale-[1.03] ' +
              'group-hover:[mix-blend-mode:normal] ' +
              (isDark
                ? 'opacity-45 blur-[2px] mix-blend-luminosity'
                : 'opacity-50 blur-[2px] mix-blend-multiply')
            }
          />
        )}

        <div
          className="absolute inset-0 transition-opacity duration-[800ms] group-hover:opacity-0"
          style={{ backgroundColor: tint, opacity: isDark ? 0.5 : 0.4 }}
        />

        <div
          className="pointer-events-none absolute -left-10 -top-10 h-64 w-64 rounded-full blur-2xl transition-opacity duration-[800ms] group-hover:opacity-90"
          style={{ backgroundColor: tint, opacity: isDark ? 0.55 : 0.75 }}
        />

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 transition-opacity duration-[800ms]"
          style={{
            background: `linear-gradient(to top, ${tint} 0%, transparent 100%)`,
            opacity: isDark ? 0.85 : 0.95,
          }}
        />

        <div className="absolute right-5 top-5 z-10">
          <span
            className="rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur-sm"
            style={{
              backgroundColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.7)',
              color: fg,
            }}
          >
            {SPORT_LABELS[event.sport]}
          </span>
        </div>

        <div className="absolute left-6 top-6 z-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: fg, opacity: 0.6 }}>
            {monthShort}
          </p>
          <p
            className="font-semibold leading-[0.82] tracking-[-0.04em] tabular-nums transition-transform duration-[600ms] ease-out group-hover:-translate-y-0.5"
            style={{ fontSize: 'clamp(5rem, 13vw, 8.5rem)', color: fg }}
          >
            {dayNumber}
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: fg, opacity: 0.6 }}>
            {dayShort}
          </p>
        </div>

        <p
          className="absolute bottom-5 left-6 right-6 z-10 truncate font-semibold leading-[0.9] tracking-tight"
          style={{
            fontSize: 'clamp(1.75rem, 5.5vw, 3rem)',
            color:    fg,
            opacity:  isDark ? 0.95 : 0.85,
          }}
          title={cityLabel}
        >
          {cityLabel}
        </p>
      </div>

      <div className="mt-4 px-0.5">
        <h3 className="text-lg font-semibold leading-[1.2] tracking-tight text-charcoal line-clamp-2">
          {event.title}
        </h3>

        <div className="mt-4 flex items-center justify-between border-t border-charcoal/10 pt-3">
          <span className="text-sm text-charcoal/70">
            {minPrice !== null
              ? <>From <span className="font-semibold text-charcoal">₹{minPrice.toLocaleString('en-IN')}</span></>
              : <span className="text-charcoal/50">Pricing TBA</span>}
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-charcoal">
            View
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
