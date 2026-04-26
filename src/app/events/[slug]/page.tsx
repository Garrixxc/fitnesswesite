import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Metadata, ResolvingMetadata } from 'next';
import { Calendar, MapPin, Mail, User, ArrowUpRight } from 'lucide-react';
import { SPORT_LABELS, SPORT_COLOR_HEX } from '@/lib/events-constants';
import { Sport } from '@/generated/client';
import { EventImageCarousel } from './_components/EventImageCarousel';
import { EventRegistrationSection } from './_components/EventRegistrationSection';
import { EventActions } from './_components/EventActions';
import { getCurrentUser, canManageEvent } from '@/lib/auth';
import { ReviewsSection } from './_components/ReviewsSection';

// Bold, energetic sport palette for the hero — saturated, white type on top.
// Paired with a deeper accent for the gradient finish.
const SPORT_HERO: Record<string, { bg: string; accent: string }> = {
  RUN:       { bg: '#0F766E', accent: '#042F2E' }, // teal
  CYCLING:   { bg: '#EA580C', accent: '#7C2D12' }, // orange
  SWIM:      { bg: '#1D4ED8', accent: '#0C1F5C' }, // blue
  TRIATHLON: { bg: '#7C3AED', accent: '#2E1065' }, // violet
  TREK:      { bg: '#15803D', accent: '#052E16' }, // green
  OTHER:     { bg: '#1F2937', accent: '#000000' }, // slate
};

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

  // Dedupe — coverImage often also lives inside images[]. Hero shows cover; strip below shows the rest.
  const allImages   = [event.coverImage, ...(event.images ?? [])].filter(Boolean) as string[];
  const uniqueImages = Array.from(new Set(allImages));
  const extraImages = uniqueImages.slice(1, 5);

  const sport      = (event.sport as any) ?? 'OTHER';
  const hero       = SPORT_HERO[sport] ?? SPORT_HERO.OTHER;
  const sportLabel = SPORT_LABELS[event.sport as any as Sport] ?? sport;

  const dateLong = eventDate.toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  const timeShort = eventDate.toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit',
  });

  // Eyebrow chips — sport · primary registration type · city
  const eyebrowParts = [
    sportLabel,
    event.registrationTypes[0]?.name,
    event.city,
  ].filter(Boolean) as string[];

  return (
    <main className="min-h-screen bg-warm-beige/40 text-charcoal selection:bg-primary selection:text-white">
      <div className="mx-auto max-w-5xl px-6 py-8 md:py-10">

        {/* Owner/Admin Actions */}
        {isOwnerOrAdmin && (
          <EventActions
            slug={event.slug}
            status={event.status as any}
            registrationMode={event.registrationMode as any}
          />
        )}

        {/* Bold, energetic hero — saturated sport color, white type, image as a punchy multiply wash */}
        <section
          className="relative mt-2 overflow-hidden rounded-3xl shadow-[0_24px_60px_-30px_rgba(0,0,0,0.45)]"
          style={{ backgroundColor: hero.bg, color: '#FFFFFF' }}
        >
          {/* Cover image — multiply blend pulls the brand color through it, so logos and white-bg posters fuse with the hero */}
          {event.coverImage && (
            <>
              <Image
                src={event.coverImage}
                alt={event.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover opacity-60 mix-blend-multiply"
              />
              {/* Diagonal accent gradient — adds depth + energy */}
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(135deg, ${hero.bg} 0%, transparent 45%, ${hero.accent} 100%)`,
                  opacity: 0.85,
                }}
              />
              {/* Bottom fade so the title always reads */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3"
                style={{ background: `linear-gradient(to top, ${hero.accent} 0%, transparent 100%)`, opacity: 0.9 }}
              />
            </>
          )}

          {/* Subtle white halo behind the wordmark */}
          <div
            className="pointer-events-none absolute -left-24 -top-32 h-96 w-96 rounded-full blur-3xl"
            style={{ backgroundColor: '#FFFFFF', opacity: 0.08 }}
          />

          <div className="relative z-10 flex min-h-[460px] flex-col justify-between gap-12 p-8 md:min-h-[560px] md:p-14">
            {/* Top — eyebrow + draft chip */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {eyebrowParts.map((part, i) => (
                  <span
                    key={i}
                    className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white"
                    style={{ opacity: i === 0 ? 1 : 0.7 }}
                  >
                    {i > 0 && <span className="mr-3 opacity-50">·</span>}
                    {part}
                  </span>
                ))}
              </div>
              {!isPublished && (
                <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                  Draft
                </span>
              )}
            </div>

            {/* Bottom — title + meta */}
            <div>
              <h1
                className="font-bold leading-[0.9] tracking-[-0.02em] text-white"
                style={{
                  fontSize: 'clamp(2.5rem, 7.5vw, 5.5rem)',
                  textShadow: '0 2px 24px rgba(0,0,0,0.18)',
                }}
              >
                {event.title}
              </h1>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-white/85">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 shrink-0 opacity-80" />
                  <span>{dateLong} · {timeShort}</span>
                </div>
                <span className="hidden h-1 w-1 rounded-full bg-white/40 md:inline-block" />
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 opacity-80" />
                  <span>{event.venue || event.location}</span>
                  {locationLine && <span className="text-white/65">· {locationLine}</span>}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Optional thumbnail strip — only when there are images BEYOND the cover */}
        {extraImages.length > 0 && (
          <div className="mt-6">
            <EventImageCarousel images={extraImages} alt={event.title} />
          </div>
        )}

        {/* Register CTA */}
        <div className="mt-10">
          <EventRegistrationSection
            event={event as any}
            user={user as any}
          />
        </div>

        {/* Distance / category chips — quiet, only if more than one */}
        {event.registrationTypes.length > 1 && (
          <section className="mt-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-charcoal/50">
              Categories
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {event.registrationTypes.map((rt: any) => (
                <span
                  key={rt.id}
                  className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-white px-3.5 py-1.5 text-sm font-medium text-charcoal"
                >
                  {rt.name}
                  {rt.distanceKm != null && (
                    <span className="text-charcoal/50">· {rt.distanceKm}K</span>
                  )}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Description */}
        <section className="mt-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-charcoal/50">
            About this event
          </p>
          <div className="mt-4 whitespace-pre-line text-base leading-relaxed text-charcoal/80">
            {event.description}
          </div>
        </section>

        {/* Organizer */}
        <section className="mt-12 rounded-2xl border border-charcoal/10 bg-white p-6 md:p-8">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-charcoal/50">
            <User className="h-3.5 w-3.5" />
            Organizer
          </p>
          <div className="mt-3 text-lg font-semibold tracking-tight text-charcoal">
            {event.organizerName ||
              (event.organizer?.role === 'ADMIN' ? 'AthleteCult' : event.organizer?.name || 'Event Organizer')}
          </div>
          {(event.organizer?.email || (event.organizer?.role === 'ADMIN')) && (
            <div className="mt-2 flex items-center gap-2 text-sm text-charcoal/60">
              <Mail className="h-4 w-4" />
              {event.organizer?.role === 'ADMIN' ? 'admin@athletecult.com' : event.organizer?.email}
            </div>
          )}
          {event.organizerUrl && (
            <a
              href={event.organizerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-charcoal hover:text-primary transition-colors"
            >
              Visit organizer website
              <ArrowUpRight className="h-4 w-4" />
            </a>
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
