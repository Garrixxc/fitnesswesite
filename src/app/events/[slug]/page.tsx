import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Calendar, MapPin, Users, Clock, TrendingUp, Mail, Phone } from 'lucide-react';
import { RegistrationForm } from './RegistrationForm';

interface PageProps {
  params: {
    slug: string;
  };
}

export default async function EventDetailPage({ params }: PageProps) {
  const event = await prisma.event.findUnique({
    where: { slug: params.slug },
    include: {
      registrationTypes: {
        orderBy: { distanceKm: 'asc' },
      },
      organizer: {
        select: {
          name: true,
          email: true,
        },
      },
      _count: {
        select: {
          registrations: true,
        },
      },
    },
  });

  if (!event) {
    notFound();
  }

  const eventDate = new Date(event.startDate);
  const isUpcoming = eventDate > new Date();
  const registrationDeadline = event.registrationDeadline
    ? new Date(event.registrationDeadline)
    : null;
  const registrationOpen =
    isUpcoming && (!registrationDeadline || registrationDeadline > new Date());

  const spotsLeft = event.capacity
    ? event.capacity - event._count.registrations
    : null;

  const locationLine = [event.city, event.state].filter(Boolean).join(', ');

  return (
    <div className="min-h-screen bg-white text-charcoal">
      <div className="relative h-[320px] w-full overflow-hidden bg-light-grey sm:h-[400px]">
        {event.coverImage ? (
          <Image
            src={event.coverImage}
            alt={event.title}
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-warm-beige">
            <span className="text-8xl">
              {event.sport === 'RUN' && '🏃'}
              {event.sport === 'CYCLING' && '🚴'}
              {event.sport === 'SWIM' && '🏊'}
              {event.sport === 'TRIATHLON' && '🏊🚴🏃'}
              {event.sport === 'TREK' && '🥾'}
              {event.sport === 'OTHER' && '🎯'}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />

        <div className="absolute left-6 top-6 flex gap-3">
          <div className="rounded-full border border-charcoal/15 bg-white/95 px-4 py-2 text-sm font-semibold text-charcoal backdrop-blur-sm">
            {event.sport}
          </div>
          {event.featured && (
            <div className="flex items-center gap-1 rounded-full border border-charcoal/15 bg-warm-beige px-4 py-2 text-sm font-semibold text-charcoal backdrop-blur-sm">
              <TrendingUp className="h-4 w-4" />
              Featured
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h1 className="text-3xl font-bold tracking-tight text-charcoal md:text-4xl lg:text-5xl">
              {event.title}
            </h1>

            {event.rating != null && event.reviewCount > 0 && (
              <div className="mt-4 flex items-center gap-3">
                <span className="text-2xl">★</span>
                <span className="text-xl font-bold text-charcoal">{event.rating.toFixed(1)}</span>
                <span className="text-charcoal/70">({event.reviewCount} reviews)</span>
              </div>
            )}

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl border border-charcoal/10 bg-light-grey/50 p-4">
                <Calendar className="h-5 w-5 shrink-0 text-charcoal/60" />
                <div>
                  <div className="text-sm text-charcoal/60">Date</div>
                  <div className="font-semibold text-charcoal">
                    {eventDate.toLocaleDateString('en-IN', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </div>
                  <div className="text-sm text-charcoal/60">
                    {eventDate.toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-charcoal/10 bg-light-grey/50 p-4">
                <MapPin className="h-5 w-5 shrink-0 text-charcoal/60" />
                <div>
                  <div className="text-sm text-charcoal/60">Location</div>
                  <div className="font-semibold text-charcoal">{event.venue || event.location}</div>
                  {locationLine && (
                    <div className="text-sm text-charcoal/60">{locationLine}</div>
                  )}
                </div>
              </div>

              {event.capacity != null && (
                <div className="flex items-start gap-3 rounded-2xl border border-charcoal/10 bg-light-grey/50 p-4">
                  <Users className="h-5 w-5 shrink-0 text-charcoal/60" />
                  <div>
                    <div className="text-sm text-charcoal/60">Capacity</div>
                    <div className="font-semibold text-charcoal">{event.capacity} participants</div>
                    {spotsLeft !== null && (
                      <div className="text-sm text-charcoal/70">{spotsLeft} spots left</div>
                    )}
                  </div>
                </div>
              )}

              {registrationDeadline && (
                <div className="flex items-start gap-3 rounded-2xl border border-charcoal/10 bg-light-grey/50 p-4">
                  <Clock className="h-5 w-5 shrink-0 text-charcoal/60" />
                  <div>
                    <div className="text-sm text-charcoal/60">Registration closes</div>
                    <div className="font-semibold text-charcoal">
                      {registrationDeadline.toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-12">
              <h2 className="text-2xl font-bold text-charcoal">About This Event</h2>
              <div className="mt-4 whitespace-pre-line leading-relaxed text-charcoal/80">
                {event.description}
              </div>
            </div>

            {event.tags.length > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-charcoal">Tags</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {event.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-charcoal/15 bg-light-grey px-3 py-1 text-sm text-charcoal/80"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-12 rounded-2xl border border-charcoal/10 bg-light-grey/30 p-6">
              <h3 className="text-xl font-bold text-charcoal">Organized By</h3>
              <div className="mt-4">
                <div className="text-lg font-semibold text-charcoal">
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
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <RegistrationForm
                event={{
                  id: event.id,
                  title: event.title,
                  slug: event.slug,
                  registrationTypes: event.registrationTypes,
                }}
                registrationOpen={registrationOpen}
                isUpcoming={isUpcoming}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
