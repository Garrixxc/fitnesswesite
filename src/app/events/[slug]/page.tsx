import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Metadata, ResolvingMetadata } from 'next';
import { Calendar, MapPin, Mail, User, ArrowUpRight } from 'lucide-react';
import { SPORT_LABELS, SPORT_COLOR_HEX } from '@/lib/events-constants';
import { Sport } from '@/generated/client';
import { EventImageCarousel } from './_components/EventImageCarousel';
import { EventRegistrationSection } from './_components/EventRegistrationSection';
import { EventActions } from './_components/EventActions';
import { getCurrentUser, canManageEvent } from '@/lib/auth';
import { ReviewsSection } from './_components/ReviewsSection';
import { UpiRegistrationFlow, type UpiRegistrationState } from './_components/UpiRegistrationFlow';
import { buildUpiLink } from '@/lib/upi';
import { getEventPromo } from '@/lib/discount';
import { leagueShareMetadata } from '@/lib/league-share';
import { CricketEventView } from './_components/CricketEventView';

// Bold, energetic sport palette for the hero — saturated, white type on top.
// Paired with a deeper accent for the gradient finish.
const SPORT_HERO: Record<string, { bg: string; accent: string }> = {
  RUN:       { bg: '#0F766E', accent: '#042F2E' }, // teal
  CYCLING:   { bg: '#EA580C', accent: '#7C2D12' }, // orange
  SWIM:      { bg: '#1D4ED8', accent: '#0C1F5C' }, // blue
  TRIATHLON: { bg: '#7C3AED', accent: '#2E1065' }, // violet
  TREK:      { bg: '#15803D', accent: '#052E16' }, // green
  CRICKET:   { bg: '#1E3A8A', accent: '#0B1437' }, // stadium navy
  OTHER:     { bg: '#1F2937', accent: '#000000' }, // slate
};

export async function generateMetadata(props: { params: Promise<{ slug: string }> }, parent: ResolvingMetadata): Promise<Metadata> {
  const params = await props.params;
  const event = await prisma.event.findUnique({
    where: { slug: params.slug },
    select: {
      title: true, sport: true, city: true, state: true,
      coverImage: true, startDate: true, status: true, venue: true, location: true,
      league: { select: { name: true, season: true } },
      registrationTypes: { select: { price: true }, orderBy: { price: 'asc' }, take: 1 },
    }
  });

  if (!event) return { title: 'Event not found' };

  const sportLabel = SPORT_LABELS[event.sport as any as Sport] || event.sport;
  const dateStr = event.startDate.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata',
  });
  const where = [event.city, event.state].filter(Boolean).join(', ');

  // Don't index DRAFT events
  const isPublished = event.status === 'PUBLISHED';

  if (event.league) {
    return {
      title: `${event.league.name}${event.league.season ? ` Season ${event.league.season}` : ''} — Register (${dateStr})`,
      description: `${event.league.name}: box cricket auction league on ${dateStr} at ${event.venue || where}. Register, get auctioned, play for the trophy.`,
      alternates: { canonical: `/events/${params.slug}` },
      ...leagueShareMetadata({
        slug: params.slug,
        path: `/events/${params.slug}`,
        name: event.league.name,
        season: event.league.season,
        dateLabel: dateStr,
        venue: (event.venue || event.location || where).split(',').slice(0, 2).join(',').trim(),
        price: event.registrationTypes[0]?.price,
      }),
      robots: isPublished ? { index: true, follow: true } : { index: false, follow: false },
    };
  }

  return {
    title: `${event.title} — ${sportLabel} in ${event.city || 'India'} (${dateStr})`,
    description: `${event.title} on ${dateStr} in ${where || 'India'}. Register, see categories, distances, and race details for this ${sportLabel.toLowerCase()} event.`,
    keywords: [
      event.title,
      sportLabel,
      `${sportLabel} ${event.city || ''}`.trim(),
      `marathon ${event.city || ''}`.trim(),
      `running events ${event.city || ''}`.trim(),
      'race registration',
      'India',
    ].filter(Boolean) as string[],
    alternates: {
      canonical: `/events/${params.slug}`,
    },
    openGraph: {
      type: 'article',
      title: `${event.title} — ${sportLabel} in ${event.city || 'India'}`,
      description: `${dateStr} · ${where || 'India'}. Register on AthleteCult.`,
      url: `/events/${params.slug}`,
      images: event.coverImage
        ? [{ url: event.coverImage, alt: event.title }]
        : [{ url: '/banners/hero-run.jpg' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${event.title} — ${dateStr}`,
      description: `${sportLabel} event in ${where || 'India'}. Register on AthleteCult.`,
      images: event.coverImage ? [event.coverImage] : ['/banners/hero-run.jpg'],
    },
    robots: isPublished
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

interface PageProps {
  params: Promise<{ slug: string }>;
}



async function getEvent(slug: string) {
  return prisma.event.findUnique({
    where: { slug },
    include: {
      registrationTypes: { orderBy: [{ distanceKm: 'asc' }, { price: 'asc' }] },
      organizer: { select: { id: true, name: true, email: true, role: true } },
      league: { select: { name: true, tagline: true, season: true, teamCount: true, pointsPerTeam: true, liveStreamUrl: true } },
    },
  });
}

/** Data for events that take manual UPI payments (registrationMode INTERNAL + upiId set). */
async function getUpiRegistrationData(
  event: { id: string; title: string; upiId: string; upiPayeeName: string | null; capacity: number | null },
  user: { id: string; email: string } | null,
) {
  const [taken, profile, existing] = await Promise.all([
    event.capacity
      ? prisma.registration.count({ where: { eventId: event.id, status: { not: 'CANCELLED' } } })
      : Promise.resolve(0),
    user ? prisma.user.findUnique({ where: { id: user.id }, select: { name: true, phone: true } }) : null,
    user
      ? prisma.registration.findUnique({
          where: { email_eventId: { email: user.email, eventId: event.id } },
          select: {
            id: true, status: true, referenceCode: true, name: true, phone: true, age: true,
            photoUrl: true, formAnswers: true, discountAmount: true,
            discountCode: { select: { code: true } },
            payment: { select: { status: true, amount: true, upiUtr: true, failureReason: true } },
          },
        })
      : null,
  ]);

  const upiLink =
    existing?.referenceCode && existing.payment
      ? buildUpiLink({
          upiId: event.upiId,
          payeeName: event.upiPayeeName,
          amount: existing.payment.amount,
          note: `${existing.referenceCode} ${event.title}`,
        })
      : null;

  return {
    spotsLeft: event.capacity ? Math.max(0, event.capacity - taken) : null,
    prefill: { name: profile?.name ?? '', phone: profile?.phone ?? '' },
    existing: existing as UpiRegistrationState | null,
    upiLink,
  };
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

export default async function EventDetailPage(props: PageProps) {
  const params = await props.params;
  const event = await getEvent(params.slug);
  const user  = await getCurrentUser();

  if (!event || (event as any).deletedAt) notFound();

  const isOwnerOrAdmin = canManageEvent(user, (event as any).organizerId);
  const isPublished    = (event as any).status === 'PUBLISHED';

  if (!isPublished && !isOwnerOrAdmin) notFound();

  const usesUpi = event.registrationMode === 'INTERNAL' && !!event.upiId;

  // Fetch reviews + eligibility (+ UPI registration state) in parallel
  const [{ reviews, total, stars, userReview }, canReview, upiData] = await Promise.all([
    getReviewsData(event.id, user?.id ?? null),
    checkCanReview(event.id, event.startDate, user?.id ?? null, user?.role ?? null),
    usesUpi ? getUpiRegistrationData({ ...event, upiId: event.upiId! }, user) : Promise.resolve(null),
  ]);
  const registrationDeadline = event.registrationDeadline ?? event.startDate;
  const upiRegistrationOpen = new Date(registrationDeadline) > new Date() && (upiData?.spotsLeft ?? 1) > 0;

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
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata',
  });
  const timeShort = eventDate.toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata',
  });

  // Eyebrow chips — sport · primary registration type · city
  const eyebrowParts = [
    sportLabel,
    event.registrationTypes[0]?.name,
    event.city,
  ].filter(Boolean) as string[];

  // ── Schema.org Event JSON-LD ──────────────────────────────────────────────
  // Drives Google's rich Event results (date pill, location, registration link).
  // This is the single biggest organic-traffic lever for an events site.
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://athletecult.com';
  const eventSchema = {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: event.title,
    description: event.description,
    startDate: eventDate.toISOString(),
    ...(event.endDate ? { endDate: new Date(event.endDate).toISOString() } : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: event.venue || event.location || event.city || 'India',
      address: {
        '@type': 'PostalAddress',
        addressLocality: event.city || undefined,
        addressRegion: event.state || undefined,
        addressCountry: 'IN',
        streetAddress: event.venue || undefined,
      },
    },
    image: event.coverImage ? [event.coverImage] : undefined,
    organizer: event.organizerName
      ? {
          '@type': 'Organization',
          name: event.organizerName,
          url: event.organizerUrl || undefined,
        }
      : undefined,
    offers: event.registrationTypes.length
      ? event.registrationTypes.map((rt: any) => ({
          '@type': 'Offer',
          name: rt.name,
          price: rt.price?.toString?.() ?? '0',
          priceCurrency: event.currency || 'INR',
          url: event.externalRegistrationUrl || `${baseUrl}/events/${event.slug}`,
          availability: 'https://schema.org/InStock',
          validFrom: event.createdAt?.toISOString?.(),
        }))
      : undefined,
    url: `${baseUrl}/events/${event.slug}`,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',   item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Events', item: `${baseUrl}/events` },
      { '@type': 'ListItem', position: 3, name: event.title, item: `${baseUrl}/events/${event.slug}` },
    ],
  };

  const jsonLd = (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    </>
  );

  if (event.league) {
    const promo = await getEventPromo(prisma, event.id, event.registrationTypes[0]?.price ?? 0);
    return (
      <>
        {jsonLd}
        <CricketEventView
          event={event as any}
          user={user}
          isOwnerOrAdmin={isOwnerOrAdmin}
          usesUpi={usesUpi}
          upiData={upiData}
          upiRegistrationOpen={upiRegistrationOpen}
          promo={promo}
        />
      </>
    );
  }

  return (
    <main className="relative min-h-screen bg-warm-beige/40 text-charcoal selection:bg-primary selection:text-white">
      {/* Schema.org structured data — drives Google's Event rich results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Soft sport-colored wash at the top of the page — gives the whole layout a tonal anchor */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
        style={{
          background: `linear-gradient(180deg, ${hero.bg}22 0%, transparent 100%)`,
        }}
      />
      <div className="relative mx-auto max-w-5xl px-6 py-8 md:py-10">

        {/* Owner/Admin Actions */}
        {isOwnerOrAdmin && (
          <EventActions
            slug={event.slug}
            status={event.status as any}
            registrationMode={event.registrationMode as any}
          />
        )}

        {/* Energetic hero — clean image up top, bold colored title block below */}
        <section className="relative mt-2 overflow-hidden rounded-3xl shadow-[0_24px_60px_-30px_rgba(0,0,0,0.35)]">
          {/* Clean cover image — no blend, no blur, full clarity. object-contain on a sport-tinted backdrop
              so posters with white margins (very common for Indian race posters) don't get cropped weirdly. */}
          {event.coverImage ? (
            <div
              className="relative aspect-[16/9] w-full"
              style={{ backgroundColor: hero.bg }}
            >
              <Image
                src={event.coverImage}
                alt={event.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-contain"
              />
              {/* Eyebrow + draft chip float over the image, in a clean white pill so they read on any poster */}
              <div className="absolute left-5 right-5 top-5 flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {eyebrowParts.map((part, i) => (
                    <span
                      key={i}
                      className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] backdrop-blur-md"
                      style={{
                        backgroundColor: i === 0 ? hero.bg : 'rgba(255,255,255,0.92)',
                        color: i === 0 ? '#FFFFFF' : '#111111',
                      }}
                    >
                      {part}
                    </span>
                  ))}
                </div>
                {!isPublished && (
                  <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-950">
                    Draft
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div
              className="flex aspect-[16/9] w-full items-center justify-center text-7xl"
              style={{ backgroundColor: hero.bg, color: 'rgba(255,255,255,0.85)' }}
            >
              {sport === 'RUN'       && '🏃'}
              {sport === 'CYCLING'   && '🚴'}
              {sport === 'SWIM'      && '🏊'}
              {sport === 'TRIATHLON' && '🏊'}
              {sport === 'TREK'      && '🥾'}
              {sport === 'OTHER'     && '🎯'}
            </div>
          )}

          {/* Bold colored title block — sits directly below the image, gives the page its energy */}
          <div
            className="relative px-7 py-9 md:px-12 md:py-12"
            style={{
              background: `linear-gradient(135deg, ${hero.bg} 0%, ${hero.accent} 100%)`,
              color: '#FFFFFF',
            }}
          >
            {/* Soft white halo for typographic depth */}
            <div
              className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full blur-3xl"
              style={{ backgroundColor: '#FFFFFF', opacity: 0.1 }}
            />

            <div className="relative">
              <h1
                className="font-bold leading-[0.92] tracking-[-0.02em] text-white"
                style={{ fontSize: 'clamp(2.25rem, 6.5vw, 4.5rem)' }}
              >
                {event.title}
              </h1>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-white/90">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 shrink-0 opacity-80" />
                  <span>{dateLong} · {timeShort}</span>
                </div>
                <span className="hidden h-1 w-1 rounded-full bg-white/50 md:inline-block" />
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 opacity-80" />
                  <span>{event.venue || event.location}</span>
                  {locationLine && <span className="text-white/70">· {locationLine}</span>}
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
          {usesUpi && upiData ? (
            <UpiRegistrationFlow
              event={{
                slug: event.slug,
                title: event.title,
                sport: event.sport,
                upiId: event.upiId!,
                upiPayeeName: event.upiPayeeName,
              }}
              price={event.registrationTypes[0]?.price ?? 0}
              signedIn={!!user}
              registrationOpen={upiRegistrationOpen}
              spotsLeft={upiData.spotsLeft}
              prefill={upiData.prefill}
              existing={upiData.existing}
              upiLink={upiData.upiLink}
            />
          ) : (
            <EventRegistrationSection
              event={event as any}
              user={user as any}
            />
          )}
        </div>

        {/* Distance / category chips — quiet, only if more than one */}
        {event.registrationTypes.length > 1 && (
          <section className="mt-12">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.22em]"
              style={{ color: hero.bg }}
            >
              Categories
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {event.registrationTypes.map((rt: any) => (
                <span
                  key={rt.id}
                  className="inline-flex items-center gap-2 rounded-full border bg-white px-3.5 py-1.5 text-sm font-medium text-charcoal"
                  style={{ borderColor: `${hero.bg}33` }}
                >
                  {rt.name}
                  {rt.distanceKm != null && (
                    <span style={{ color: hero.bg }}>· {rt.distanceKm}K</span>
                  )}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Description */}
        <section className="mt-12">
          <p
            className="text-[11px] font-bold uppercase tracking-[0.22em]"
            style={{ color: hero.bg }}
          >
            About this event
          </p>
          <div
            className="mt-4 border-l-2 pl-5 whitespace-pre-line text-base leading-relaxed text-charcoal/80"
            style={{ borderColor: `${hero.bg}55` }}
          >
            {event.description}
          </div>
        </section>

        {/* Organizer */}
        <section className="mt-12 rounded-2xl border border-charcoal/10 bg-white p-6 md:p-8">
          <p
            className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em]"
            style={{ color: hero.bg }}
          >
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
