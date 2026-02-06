import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { Calendar, MapPin, Mail, Phone, User } from 'lucide-react';
import { SPORT_LABELS } from '@/lib/events-constants';
import { EventImageCarousel } from './_components/EventImageCarousel';
import { OrganizerRegisterButton } from './OrganizerRegisterButton';

interface PageProps {
  params: { slug: string };
}

export default async function EventDetailPage({ params }: PageProps) {
  const event = await prisma.event.findUnique({
    where: { slug: params.slug },
    include: {
      registrationTypes: { orderBy: [{ distanceKm: 'asc' }, { price: 'asc' }] },
      organizer: { select: { name: true, email: true } },
    },
  });

  if (!event) notFound();

  const eventDate = new Date(event.startDate);
  const locationLine = [event.city, event.state].filter(Boolean).join(', ');
  const images = [event.coverImage, ...(event.images ?? [])].filter(Boolean) as string[];
  const displayImages = images.length >= 2 ? images.slice(0, 2) : images.length ? images : [];

  return (
    <main className="min-h-screen bg-white text-charcoal">
      <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
        {/* Image carousel */}
        {displayImages.length > 0 ? (
          <EventImageCarousel images={displayImages} alt={event.title} />
        ) : (
          <div className="flex aspect-[16/10] items-center justify-center rounded-3xl bg-light-grey text-6xl shadow-[0_4px_24px_-4px_rgba(0,0,0,0.06)]">
            {event.sport === 'RUN' && '🏃'}
            {event.sport === 'CYCLING' && '🚴'}
            {event.sport === 'SWIM' && '🏊'}
            {event.sport === 'TRIATHLON' && '🏊'}
            {event.sport === 'TREK' && '🥾'}
            {event.sport === 'OTHER' && '🎯'}
          </div>
        )}

        {/* Summary */}
        <div className="mt-8">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-charcoal/15 bg-light-grey px-3 py-1 text-sm font-semibold text-charcoal">
              {SPORT_LABELS[event.sport]}
            </span>
            {event.registrationTypes.slice(0, 5).map((rt) => (
              <span
                key={rt.id}
                className="rounded-full bg-warm-beige px-3 py-1 text-sm font-medium text-charcoal"
              >
                {rt.name}
              </span>
            ))}
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-charcoal md:text-4xl">
            {event.title}
          </h1>
          <p className="mt-2 font-handwriting text-2xl text-charcoal md:text-3xl">
            Push Your Limits. Run With Purpose.
          </p>

          <div className="mt-6 flex flex-wrap gap-4 text-charcoal/80">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 shrink-0 text-charcoal/60" />
              <span>
                {eventDate.toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
                {' · '}
                {eventDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 shrink-0 text-charcoal/60" />
              <span>{event.venue || event.location}</span>
              {locationLine && <span className="text-charcoal/60">({locationLine})</span>}
            </div>
          </div>
        </div>

        {/* Register CTA */}
        <div className="mt-8">
          <OrganizerRegisterButton url={event.organizerWebsiteUrl} eventTitle={event.title} />
        </div>

        {/* Description */}
        <section className="mt-12">
          <h2 className="text-xl font-bold text-charcoal">About This Event</h2>
          <div className="mt-4 whitespace-pre-line leading-relaxed text-charcoal/80">
            {event.description}
          </div>
        </section>

        {/* Route / Eligibility - if we had dedicated fields we'd show them; for now description covers it */}

        {/* Organizer */}
        <section className="mt-12 rounded-3xl border border-charcoal/10 bg-light-grey/50 p-6">
          <h3 className="flex items-center gap-2 text-lg font-bold text-charcoal">
            <User className="h-5 w-5" />
            Organizer
          </h3>
          <div className="mt-3 font-semibold text-charcoal">
            {event.organizerName || event.organizer?.name || 'Event Organizer'}
          </div>
          {event.organizerEmail && (
            <div className="mt-2 flex items-center gap-2 text-sm text-charcoal/70">
              <Mail className="h-4 w-4" />
              {event.organizerEmail}
            </div>
          )}
          {event.organizerPhone && (
            <div className="mt-1 flex items-center gap-2 text-sm text-charcoal/70">
              <Phone className="h-4 w-4" />
              {event.organizerPhone}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
