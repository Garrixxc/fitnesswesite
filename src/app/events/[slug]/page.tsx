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

  return (
    <div className="min-h-screen bg-brand-background text-white">
      {/* Hero Image */}
      <div className="relative h-[400px] w-full overflow-hidden bg-brand-surface">
        {event.coverImage ? (
          <Image
            src={event.coverImage}
            alt={event.title}
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary to-accent">
            <span className="text-9xl">
              {event.sport === 'RUN' && '🏃'}
              {event.sport === 'CYCLING' && '🚴'}
              {event.sport === 'SWIM' && '🏊'}
              {event.sport === 'TRIATHLON' && '🏊🚴🏃'}
              {event.sport === 'TREK' && '🥾'}
              {event.sport === 'OTHER' && '🎯'}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-background via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute left-6 top-6 flex gap-3">
          <div className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur-sm">
            {event.sport}
          </div>
          {event.featured && (
            <div className="flex items-center gap-1 rounded-full border border-accent/30 bg-accent/20 px-4 py-2 text-sm font-semibold backdrop-blur-sm">
              <TrendingUp className="h-4 w-4" />
              Featured
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-12 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <h1 className="font-heading text-4xl font-extrabold md:text-5xl">{event.title}</h1>

            {/* Rating */}
            {event.rating && event.reviewCount > 0 && (
              <div className="mt-4 flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <span className="text-2xl text-accent">★</span>
                  <span className="text-xl font-bold">{event.rating.toFixed(1)}</span>
                </div>
                <span className="text-text-muted">({event.reviewCount} reviews)</span>
              </div>
            )}

            {/* Quick Info */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="card-glass flex items-start gap-3 p-4">
                <Calendar className="h-5 w-5 text-primary-300" />
                <div>
                  <div className="text-sm text-text-muted">Date</div>
                  <div className="font-semibold">
                    {eventDate.toLocaleDateString('en-IN', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </div>
                  <div className="text-sm text-text-muted">
                    {eventDate.toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>

              <div className="card-glass flex items-start gap-3 p-4">
                <MapPin className="h-5 w-5 text-primary-300" />
                <div>
                  <div className="text-sm text-text-muted">Location</div>
                  <div className="font-semibold">{event.venue || event.location}</div>
                  <div className="text-sm text-text-muted">
                    {event.city}, {event.state}
                  </div>
                </div>
              </div>

              {event.capacity && (
                <div className="card-glass flex items-start gap-3 p-4">
                  <Users className="h-5 w-5 text-accent" />
                  <div>
                    <div className="text-sm text-text-muted">Capacity</div>
                    <div className="font-semibold">{event.capacity} participants</div>
                    {spotsLeft !== null && (
                      <div className="text-sm text-accent">
                        {spotsLeft} spots left
                      </div>
                    )}
                  </div>
                </div>
              )}

              {registrationDeadline && (
                <div className="card-glass flex items-start gap-3 p-4">
                  <Clock className="h-5 w-5 text-accent" />
                  <div>
                    <div className="text-sm text-text-muted">Registration Closes</div>
                    <div className="font-semibold">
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

            {/* Description */}
            <div className="mt-12">
              <h2 className="font-heading text-2xl font-bold">About This Event</h2>
              <div className="mt-4 whitespace-pre-line text-text-muted leading-relaxed">
                {event.description}
              </div>
            </div>

            {/* Tags */}
            {event.tags.length > 0 && (
              <div className="mt-8">
                <h3 className="font-heading text-lg font-semibold">Tags</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {event.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Organizer */}
            <div className="card-glass mt-12 p-6">
              <h3 className="font-heading text-xl font-bold">Organized By</h3>
              <div className="mt-4">
                <div className="text-lg font-semibold">
                  {event.organizerName || event.organizer?.name || 'Event Organizer'}
                </div>
                {event.organizerEmail && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-text-muted">
                    <Mail className="h-4 w-4" />
                    {event.organizerEmail}
                  </div>
                )}
                {event.organizerPhone && (
                  <div className="mt-1 flex items-center gap-2 text-sm text-text-muted">
                    <Phone className="h-4 w-4" />
                    {event.organizerPhone}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - Registration */}
          <div className="lg:col-span-1">
            <div className="sticky top-6">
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
