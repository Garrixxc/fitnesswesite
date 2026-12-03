'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { SPORT_LABELS } from '@/lib/events-constants';
import type { Sport } from '@/generated/client';

export type EventCardData = {
  id: string;
  slug: string;
  title: string;
  sport: Sport;
  startDate: string;
  city: string | null;
  coverImage: string | null;
  images: string[];
  externalRegistrationUrl: string | null;
  registrationTypes: { id: string; name: string; price: number }[];
};

interface EventCardProps {
  event: EventCardData;
  index?: number;
}

/**
 * Hybrid card: typographic date stamp + softened poster backdrop.
 * Image contributes color and texture; type stays the protagonist.
 *
 * Layering, bottom → top:
 *   1. Sport-tinted base color
 *   2. Cover image (object-cover, dim + multiply-blend so it tints into the base)
 *   3. Tint overlay (softens, reduces contrast)
 *   4. Soft white wash on the date corner so the numeral is always legible
 *   5. Typography
 */

const SPORT_TINT: Record<Sport, string> = {
  RUN:       '#F2EDE6',
  CYCLING:   '#E6EBE7',
  SWIM:      '#E4EAEC',
  TRIATHLON: '#1A1A1A',
  TREK:      '#ECE6D9',
  CRICKET:   '#E3E7F0',
  OTHER:     '#EEECE8',
};

export function EventCard({ event, index = 0 }: EventCardProps) {
  const cover = event.coverImage ?? event.images?.[0] ?? null;
  const date  = new Date(event.startDate);

  const realPrices = event.registrationTypes.map(rt => rt.price).filter(p => p > 0);
  const minPrice   = realPrices.length > 0 ? Math.min(...realPrices) : null;

  const dayShort   = date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'Asia/Kolkata' }).toUpperCase();
  const dayNumber  = Number(date.toLocaleDateString('en-US', { day: 'numeric', timeZone: 'Asia/Kolkata' }));
  const monthShort = date.toLocaleDateString('en-US', { month: 'short', timeZone: 'Asia/Kolkata' }).toUpperCase();
  const cityLabel  = (event.city ?? 'INDIA').toUpperCase();

  const tint   = SPORT_TINT[event.sport] ?? SPORT_TINT.OTHER;
  const isDark = event.sport === 'TRIATHLON';
  const fg     = isDark ? '#FFFFFF' : '#111111';

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.3), ease: 'easeOut' }}
      className="group"
    >
      <Link href={`/events/${event.slug}`} className="block">
        <div
          className="relative aspect-[4/5] overflow-hidden rounded-xl"
          style={{ backgroundColor: tint, color: fg }}
        >
          {/* 1. Cover image — softened texture by default, true artwork on hover.
                Light blur hides poster text/phone numbers; on hover blur clears,
                opacity hits 100%, and blend mode flips to normal so colors
                read as themselves rather than as a sepia wash. */}
          {cover && (
            <Image
              src={cover}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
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

          {/* 2. Tint wash — strong by default to unify loud posters, fades
                almost completely on hover for a clean reveal. */}
          <div
            className="absolute inset-0 transition-opacity duration-[800ms] group-hover:opacity-0"
            style={{ backgroundColor: tint, opacity: isDark ? 0.5 : 0.4 }}
          />

          {/* 3. Soft radial behind the date numeral — stays present on hover
                so the "30" remains legible against the revealed image. */}
          <div
            className="pointer-events-none absolute -left-10 -top-10 h-64 w-64 rounded-full blur-2xl transition-opacity duration-[800ms] group-hover:opacity-90"
            style={{
              backgroundColor: tint,
              opacity: isDark ? 0.55 : 0.75,
            }}
          />

          {/* 4. Bottom gradient — keeps city legible. Stays full strength on
                hover (image reveals from the middle, type stays anchored). */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 transition-opacity duration-[800ms]"
            style={{
              background: `linear-gradient(to top, ${tint} 0%, transparent 100%)`,
              opacity: isDark ? 0.85 : 0.95,
            }}
          />

          {/* Sport tag — top-right */}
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

          {/* Date stamp — top-left, the protagonist */}
          <div className="absolute left-6 top-6 z-10">
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: fg, opacity: 0.6 }}
            >
              {monthShort}
            </p>
            <p
              className="font-semibold leading-[0.82] tracking-[-0.04em] tabular-nums transition-transform duration-[600ms] ease-out group-hover:-translate-y-0.5"
              style={{ fontSize: 'clamp(5rem, 13vw, 8.5rem)', color: fg }}
            >
              {dayNumber}
            </p>
            <p
              className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: fg, opacity: 0.6 }}
            >
              {dayShort}
            </p>
          </div>

          {/* City — bottom, prominent */}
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

        {/* Title + meta */}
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
    </motion.article>
  );
}
