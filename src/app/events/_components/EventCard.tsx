'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Calendar, MapPin, ExternalLink } from 'lucide-react';
import { SPORT_LABELS, SPORT_COLOR_HEX } from '@/lib/events-constants';
import type { Sport } from '@/generated/client';

const SPORT_ICONS: Record<Sport, string> = {
  RUN: '🏃',
  CYCLING: '🚴',
  SWIM: '🏊',
  TRIATHLON: '🏊',
  TREK: '🥾',
  OTHER: '🎯',
};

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

export function EventCard({ event, index = 0 }: EventCardProps) {
  const imgs = [event.coverImage, ...(event.images || [])].filter(Boolean).slice(0, 2) as string[];
  const sportHex = SPORT_COLOR_HEX[event.sport] ?? '#64748b';
  const dateStr = new Date(event.startDate).toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = new Date(event.startDate).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  const registerUrl = event.externalRegistrationUrl?.trim()
    ? (event.externalRegistrationUrl.startsWith('http') ? event.externalRegistrationUrl : `https://${event.externalRegistrationUrl}`)
    : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      whileHover={{ y: -4 }}
      className="group"
    >
      <Link href={`/events/${event.slug}`} className="block">
        <div className="overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-[0_4px_24px_-4px_rgba(0,0,0,0.06)] transition-all duration-300 hover:shadow-[0_12px_40px_-8px_rgba(0,0,0,0.12)]">
          {/* Image */}
          <div className="relative aspect-[16/10] overflow-hidden bg-light-grey">
            {imgs[0] ? (
              <Image
                src={imgs[0]}
                alt=""
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            ) : (
              <div
                className="flex h-full items-center justify-center text-4xl text-white/90"
                style={{ backgroundColor: sportHex }}
              >
                {SPORT_ICONS[event.sport]}
              </div>
            )}
            <div
              className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold text-white shadow-sm"
              style={{ backgroundColor: sportHex }}
            >
              {SPORT_LABELS[event.sport]}
            </div>
          </div>

          <div className="p-4">
            <h3 className="font-semibold leading-snug text-charcoal line-clamp-2 group-hover:text-charcoal/90">
              {event.title}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-charcoal/70">
              {event.city && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  {event.city}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 shrink-0" />
                {dateStr} · {timeStr}
              </span>
            </div>
            {event.registrationTypes.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {event.registrationTypes.slice(0, 4).map((rt) => (
                  <span
                    key={rt.id}
                    className="rounded-full bg-warm-beige/80 px-2.5 py-0.5 text-xs font-medium text-charcoal"
                  >
                    {rt.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </Link>

      {registerUrl && (
        <div className="mt-3" onClick={(e) => e.preventDefault()}>
          <a
            href={registerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-charcoal bg-charcoal px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-charcoal/90"
            onClick={(e) => e.stopPropagation()}
          >
            Register
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      )}
    </motion.article>
  );
}
