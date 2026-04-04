'use client';

import { Sport } from '@/generated/client';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, MapPin, TrendingUp } from 'lucide-react';
import type { EventForCard } from './FeaturedEventsSection';

const sportLabels: Record<Sport, string> = {
  RUN: 'Running',
  CYCLING: 'Cycling',
  SWIM: 'Swimming',
  TRIATHLON: 'Triathlon',
  TREK: 'Trekking',
  OTHER: 'Other',
};

const sportIcons: Record<Sport, string> = {
  RUN: '🏃',
  CYCLING: '🚴',
  SWIM: '🏊',
  TRIATHLON: '🏊🚴🏃',
  TREK: '🥾',
  OTHER: '🎯',
};

export function EventCardAthleteCult({ event }: { event: EventForCard }) {
  const minPrice = event.registrationTypes?.[0]?.price ?? 0;
  const eventDate = new Date(event.startDate);
  const isUpcoming = eventDate > new Date();

  return (
    <Link href={`/events/${event.slug}`} className="block h-full">
      <div className="group relative h-full overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-card transition-all duration-300 hover:scale-[1.03] hover:shadow-card-hover hover:-translate-y-0.5">
        <div className="relative aspect-[16/9] overflow-hidden bg-light-grey">
          {event.coverImage ? (
            <Image
              src={event.coverImage}
              alt={event.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-warm-beige/50">
              <span className="text-5xl opacity-60">{sportIcons[event.sport]}</span>
            </div>
          )}
          <div className="absolute left-3 top-3 rounded-full border border-charcoal/10 bg-white/95 px-3 py-1 text-xs font-semibold text-charcoal backdrop-blur-sm">
            {sportLabels[event.sport]}
          </div>
          {event.featured && (
            <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full border border-charcoal/15 bg-warm-beige px-3 py-1 text-xs font-semibold text-charcoal">
              <TrendingUp className="h-3 w-3" />
              Featured
            </div>
          )}
        </div>
        <div className="p-5">
          <h3 className="font-semibold leading-tight text-charcoal group-hover:text-charcoal/90">
            {event.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm text-charcoal/70">
            {event.description}
          </p>
          <div className="mt-4 space-y-2 text-sm text-charcoal/60">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-charcoal/50" />
              <span>
                {eventDate.toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-charcoal/50" />
              <span>{event.city || event.location}</span>
            </div>
          </div>
          {event.rating != null && event.reviewCount > 0 && (
            <div className="mt-3 flex items-center gap-2 text-sm text-charcoal/70">
              <span className="font-medium">★ {event.rating.toFixed(1)}</span>
              <span>({event.reviewCount} reviews)</span>
            </div>
          )}
          <div className="mt-4 flex items-center justify-between border-t border-charcoal/10 pt-4">
            <div>
              <div className="text-xs text-charcoal/60">From</div>
              <div className="text-lg font-bold text-charcoal">₹{minPrice.toLocaleString()}</div>
            </div>
            <span className="rounded-full bg-charcoal px-4 py-2 text-sm font-semibold text-white transition-transform group-hover:scale-105">
              {isUpcoming ? 'Register' : 'View'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
