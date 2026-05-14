import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Building2 } from 'lucide-react';
import { ClubCard } from '@/components/clubs/ClubCard';
import { ClubFilters } from '@/components/clubs/ClubFilters';
import { Sport, ClubType } from '@/generated/client';

export const metadata: Metadata = {
    title: "Running Clubs & Fitness Communities in India | AthleteCult",
    description: "Find running clubs, cycling collectives, and fitness communities near you. Discover verified clubs across Mumbai, Delhi, Bengaluru, Pune, and cities across India.",
    keywords: [
        'running clubs India', 'cycling clubs India', 'fitness communities India',
        'running crew Mumbai', 'running club Bengaluru', 'Delhi running group',
        'triathlon club India', 'athletics community',
    ],
    alternates: {
        canonical: '/clubs',
    },
    openGraph: {
        title: 'Running Clubs & Fitness Communities in India | AthleteCult',
        description: 'Find running crews, cycling collectives, and training communities across India. Join a club that matches your pace.',
        url: '/clubs',
        images: [{ url: '/banners/hero-run.jpg', width: 1200, height: 630, alt: 'Running and fitness clubs in India' }],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Running Clubs in India | AthleteCult',
        description: 'Discover running crews and fitness communities near you across India.',
        images: ['/banners/hero-run.jpg'],
    },
};


export const revalidate = 60;

export default async function ClubsPage(
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>
    }
) {
    const searchParams = await props.searchParams;
    // Parse filters
    const query = typeof searchParams.q === 'string' ? searchParams.q : undefined;
    const city = typeof searchParams.city === 'string' ? searchParams.city : undefined;
    const sport = typeof searchParams.sport === 'string' ? searchParams.sport as Sport : undefined;
    const type = typeof searchParams.type === 'string' ? searchParams.type as ClubType : undefined;
    const verified = searchParams.verified === 'true';

    // Build prisma where clause
    const where: any = {};
    if (query) {
        where.OR = [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
            { tagline: { contains: query, mode: 'insensitive' } },
        ];
    }
    if (city) where.city = city;
    if (sport) where.primarySport = sport;
    if (type) where.clubType = type;
    if (verified) where.verified = true;

    // Fetch all clubs and unique cities for filter
    const [clubs, featuredClubs, allCities] = await Promise.all([
        prisma.club.findMany({
            where,
            orderBy: [{ verified: 'desc' }, { createdAt: 'desc' }],
        }),
        prisma.club.findMany({
            where: { featured: true },
            take: 3,
            orderBy: { updatedAt: 'desc' }
        }),
        prisma.club.findMany({
            select: { city: true },
            distinct: ['city'],
            where: { city: { not: null } }
        })
    ]);

    const cities = allCities.map(c => c.city).filter(Boolean) as string[];

    return (
        <div className="min-h-screen bg-warm-beige/30 text-charcoal selection:bg-primary selection:text-white">
            {/* Centered hero — matches /train and /events pattern */}
            <section className="relative overflow-hidden border-b border-charcoal/10 bg-white pb-12 pt-12 md:pb-16 md:pt-20">
                <div className="absolute inset-0 -z-10 bg-grid-light opacity-60" />
                <div className="relative mx-auto max-w-7xl px-6">
                    <div className="text-center">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-charcoal/50">
                            Clubs · Crews · Collectives
                        </p>
                        <h1 className="mt-4 text-5xl font-bold tracking-tight text-charcoal sm:text-6xl lg:text-7xl">
                            Find your <span className="font-handwriting text-primary">People</span>
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-lg text-charcoal/60 md:text-xl">
                            Running crews, cycling collectives, and training communities — across India and the world.
                            Show up for one ride and you might never run alone again.
                        </p>
                    </div>

                    <div className="mt-10 md:mt-12">
                        <ClubFilters cities={cities} />
                    </div>
                </div>
            </section>

            {/* Featured strip — only on the unfiltered view */}
            {!query && !city && !sport && !type && !verified && featuredClubs.length > 0 && (
                <section className="px-6 pt-14 md:pt-20">
                    <div className="mx-auto max-w-7xl">
                        <div className="mb-6 flex items-end justify-between">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-charcoal/50">
                                Featured this week
                            </p>
                        </div>
                        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                            {featuredClubs.map((club) => (
                                <ClubCard key={`featured-${club.id}`} club={club} />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Main listing */}
            <section className="px-6 py-14 md:py-20">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-6 flex items-end justify-between">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-charcoal/50">
                            {query || city || sport ? 'Filtered results' : 'All clubs'} · {clubs.length}
                        </p>
                    </div>

                    {clubs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-charcoal/15 bg-white py-24 text-center">
                            <div className="mb-5 rounded-full bg-charcoal/5 p-5">
                                <Building2 className="h-8 w-8 text-charcoal/30" />
                            </div>
                            <h3 className="text-lg font-semibold text-charcoal">No clubs match those filters</h3>
                            <p className="mt-2 max-w-md text-sm text-charcoal/60">
                                Try a different sport or city, or browse all clubs.
                            </p>
                            <Link
                                href="/clubs"
                                className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 px-5 py-2 text-sm font-semibold text-charcoal hover:bg-charcoal hover:text-white transition-colors"
                            >
                                Browse all clubs
                            </Link>
                        </div>
                    ) : (
                        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                            {clubs.map((club) => (
                                <ClubCard key={club.id} club={club} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Quiet CTA — list your club */}
            <section className="border-t border-charcoal/10 bg-white px-6 py-16 md:py-24">
                <div className="mx-auto flex max-w-4xl flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-charcoal/50">
                            Run a club?
                        </p>
                        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-charcoal md:text-3xl">
                            Get listed on AthleteCult.
                        </h2>
                        <p className="mt-2 max-w-xl text-sm text-charcoal/60 md:text-base">
                            Free for community-led crews. Reach athletes near you and across India.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Link
                            href="/contact?type=club"
                            className="inline-flex items-center gap-1.5 rounded-full bg-charcoal px-5 py-2.5 text-sm font-semibold text-white hover:bg-charcoal/90 transition-colors"
                        >
                            Submit your club
                        </Link>
                        <Link
                            href="/about"
                            className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 px-5 py-2.5 text-sm font-semibold text-charcoal hover:bg-charcoal/5 transition-colors"
                        >
                            Learn more
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
