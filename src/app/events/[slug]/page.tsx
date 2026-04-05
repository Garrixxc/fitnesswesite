import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { Metadata, ResolvingMetadata } from 'next';
import { Calendar, MapPin, Mail, Phone, User, ChevronRight } from 'lucide-react';
import { SPORT_LABELS } from '@/lib/events-constants';
import { Sport } from '@/generated/client';
import { EventImageCarousel } from './_components/EventImageCarousel';
import { EventRegistrationSection } from './_components/EventRegistrationSection';
import { EventActions } from './_components/EventActions';
import { getCurrentUser, canManageEvent } from '@/lib/auth';
import { ReviewsSection } from './_components/ReviewsSection';

export async function generateMetadata(
  { params }: { params: { slug: string } },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const event = await prisma.event.findUnique({
    where: { slug: params.slug },
    select: { title: true, sport: true, city: true }
  });

  if (!event) return {};

  const sportLabel = SPORT_LABELS[event.sport as any as Sport] || event.sport;

  return {
    title: `${event.title} - ${sportLabel} in ${event.city}`,
    description: `Register for ${event.title}, a ${sportLabel} event in ${event.city}. Get all the details on race day, registration categories, and join the community.`,
    alternates: {
      canonical: `/events/${params.slug}`,
    },
    openGraph: {
      title: event.title,
      description: `Join the ${event.title} in ${event.city}. Register now on AthleteCult.`,
      url: `https://athletecult.com/events/${params.slug}`,
    }
  };
}

interface PageProps {
  params: { slug: string };
}



async function getEvent(slug: string) {
  return prisma.event.findUnique({
    where: { slug },
    include: {
      registrationTypes: { orderBy: [{ distanceKm: 'asc' }, { price: 'asc' }] },
      organizer: { select: { id: true, name: true, email: true, role: true } },
    },
  });
}

async function getReviewsData(eventId: string, userId: string | null) {
  const PAGE_SIZE = 10;

  const [reviews, total, breakdown] = await Promise.all([
    prisma.eventReview.findMany({
      where:   { eventId },
      orderBy: { createdAt: 'desc' },
      take:    PAGE_SIZE,
      select: {
        id:        true,
        rating:    true,
        comment:   true,
        createdAt: true,
        user: {
          select: {
            id:    true,
            name:  true,
            image: true,
            preferences: { select: { displayName: true } },
          },
        },
      },
    }),
    prisma.eventReview.count({ where: { eventId } }),
    prisma.eventReview.groupBy({
      by:    ['rating'],
      where: { eventId },
      _count: { rating: true },
    }),
  ]);

  const stars: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  breakdown.forEach(b => { stars[b.rating] = b._count.rating; });

  const userReview = userId
    ? (reviews.find(r => r.user.id === userId) ?? null)
    : null;

  return { reviews, total, stars, userReview };
}

async function checkCanReview(
  eventId:   string,
  startDate: Date,
  userId:    string | null,
  userRole:  string | null,
): Promise<boolean> {
  if (!userId) return false;

  // Must not have reviewed already
  const existing = await prisma.eventReview.findUnique({
    where:  { userId_eventId: { userId, eventId } },
    select: { id: true },
  });
  if (existing) return false;

  // Admins can always review (for moderation / testing)
  if (userRole === 'ADMIN') return true;

  // Any logged-in user can review once the event has taken place.
  // We don't require an internal registration because most events redirect
  // to external sites (Procam, BookMyMarathon, etc.) and never create a
  // Registration row in our database.
  return new Date(startDate) <= new Date();
}

export default async function EventDetailPage({ params }: PageProps) {
  const event = await getEvent(params.slug);
  const user  = await getCurrentUser();

  if (!event || (event as any).deletedAt) notFound();

  const isOwnerOrAdmin = canManageEvent(user, (event as any).organizerId);
  const isPublished    = (event as any).status === 'PUBLISHED';

  if (!isPublished && !isOwnerOrAdmin) notFound();

  // Fetch reviews + eligibility in parallel
  const [{ reviews, total, stars, userReview }, canReview] = await Promise.all([
    getReviewsData(event.id, user?.id ?? null),
    checkCanReview(event.id, event.startDate, user?.id ?? null, user?.role ?? null),
  ]);

  const eventDate = new Date(event.startDate);
  const locationLine = [event.city, event.state].filter(Boolean).join(', ');
  const images = [event.coverImage, ...(event.images ?? [])].filter(Boolean) as string[];
  const displayImages = images.length >= 2 ? images.slice(0, 2) : images.length ? images : [];

  return (
    <main className="min-h-screen bg-white text-charcoal">
      <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">

        {/* Owner/Admin Actions */}
        {isOwnerOrAdmin && (
          <EventActions
            slug={event.slug}
            status={event.status as any}
            registrationMode={event.registrationMode as any}
          />
        )}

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
            {!isPublished && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800">
                DRAFT
              </span>
            )}
            <span
              className="rounded-full px-3 py-1 text-sm font-semibold text-white"
              style={{
                backgroundColor:
                  (event.sport as any) === 'RUN' ? '#0d9488' : (event.sport as any) === 'CYCLING' ? '#ea580c' : (event.sport as any) === 'SWIM' ? '#2563eb' : (event.sport as any) === 'TRIATHLON' ? '#7c3aed' : (event.sport as any) === 'TREK' ? '#16a34a' : '#64748b',
              }}
            >
              {SPORT_LABELS[event.sport as any as Sport]}
            </span>
            {event.registrationTypes.slice(0, 5).map((rt: any) => (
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
          <EventRegistrationSection
            event={event as any}
            user={user as any}
          />
        </div>

        {/* Description */}
        <section className="mt-12">
          <h2 className="text-xl font-bold text-charcoal">About This Event</h2>
          <div className="mt-4 whitespace-pre-line leading-relaxed text-charcoal/80">
            {event.description}
          </div>
        </section>

        {/* Organizer */}
        <section className="mt-12 rounded-3xl border border-charcoal/10 bg-light-grey/50 p-6">
          <h3 className="flex items-center gap-2 text-lg font-bold text-charcoal">
            <User className="h-5 w-5" />
            Organizer
          </h3>
          <div className="mt-3 font-semibold text-charcoal">
            {event.organizerName ||
              (event.organizer?.role === 'ADMIN' ? 'Admin' : event.organizer?.name || 'Event Organizer')}
          </div>
          {(event.organizer?.email || (event.organizer?.role === 'ADMIN')) && (
            <div className="mt-2 flex items-center gap-2 text-sm text-charcoal/70">
              <Mail className="h-4 w-4" />
              {event.organizer?.role === 'ADMIN' ? 'admin@athletecult.com' : event.organizer?.email}
            </div>
          )}
          {(event.organizerUrl || event.organizerName) && (
            <div className="mt-4 border-t border-charcoal/10 pt-4">
              {event.organizerName && (
                <div className="font-semibold text-charcoal">
                  Hosted by: {event.organizerName}
                </div>
              )}
              {event.organizerUrl && (
                <a
                  href={event.organizerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  Visit Organizer Website <ChevronRight className="h-3 w-3" />
                </a>
              )}
            </div>
          )}
        </section>

        {/* Reviews */}
        <ReviewsSection
          eventSlug={event.slug}
          initialReviews={reviews as any}
          totalCount={total}
          averageRating={event.rating ?? 0}
          stars={stars}
          canReview={canReview}
          isLoggedIn={!!user}
          currentUserId={user?.id ?? null}
          userReview={userReview as any}
        />

      </div>
    </main>
  );
}
