import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Building2, Sparkles, Plus } from 'lucide-react';
import { ClubCard } from '@/components/clubs/ClubCard';
import { ClubFilters } from '@/components/clubs/ClubFilters';
import { Sport, ClubType } from '@/generated/client';

export const metadata: Metadata = {
    title: "Athletics Clubs & Communities | AthleteCult",
    description: "Find your squad. Discover local running, cycling, and fitness communities across India. Join a group that matches your pace and passion.",
};

export const revalidate = 60;

export default async function ClubsPage({
    searchParams
}: {
    searchParams: { [key: string]: string | string[] | undefined }
}) {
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
            {/* Elegant Hero Header */}
            <section className="relative overflow-hidden border-b border-charcoal/5 bg-white pb-20 pt-24 md:pb-32 md:pt-40">
                <div className="absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(circle_at_top_right,rgba(255,87,34,0.05),transparent_40%)]" />
                <div className="absolute inset-x-0 bottom-0 -z-10 h-full bg-[radial-gradient(circle_at_bottom_left,rgba(255,87,34,0.03),transparent_40%)]" />

                <div className="relative mx-auto max-w-7xl px-6">
                    <div className="flex flex-col items-center text-center">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-bold text-primary animate-in fade-in slide-in-from-bottom-4 duration-700">
                            <Sparkles className="h-4 w-4" />
                            EXPLORE ATHLETE COMMUNITIES
                        </div>
                        <h1 className="text-6xl font-black tracking-tighter text-charcoal sm:text-8xl lg:text-9xl animate-in fade-in slide-in-from-bottom-8 duration-700">
                            Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-600">Squad.</span>
                        </h1>
                        <p className="mx-auto mt-8 max-w-2xl text-xl font-medium leading-relaxed text-charcoal/60 md:text-2xl animate-in fade-in slide-in-from-bottom-10 duration-1000">
                            Discover premium running crews, cycling collectives, and fitness communities designed to push you further.
                        </p>
                    </div>

                    {/* Integrated Search & Filter */}
                    <div className="mt-16 animate-in fade-in zoom-in-95 duration-1000">
                        <ClubFilters cities={cities} />
                    </div>
                </div>
            </section>

            {/* Featured Clubs Horizontal (Only if no active filters or just showing all) */}
            {!query && !city && !sport && !type && !verified && featuredClubs.length > 0 && (
                <section className="px-6 py-16 bg-white/50">
                    <div className="mx-auto max-w-7xl">
                        <div className="mb-10 flex items-center justify-between">
                            <h2 className="text-3xl font-black tracking-tight flex items-center gap-3 italic">
                                <span className="h-2 w-12 bg-primary rounded-full" />
                                FEATURED COMMUNITIES
                            </h2>
                        </div>
                        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                            {featuredClubs.map((club) => (
                                <ClubCard key={`featured-${club.id}`} club={club} />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Main Listing Section */}
            <section className="px-6 py-20 md:py-32">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-12 flex items-center justify-between">
                        <div>
                            <h2 className="text-4xl font-black tracking-tight text-charcoal">
                                {query || city || sport ? 'Filtered Results' : 'All Clubs'}
                            </h2>
                            <p className="mt-2 font-bold text-charcoal/30">
                                SHOWING {clubs.length} EXPERIENCES NEAR YOU
                            </p>
                        </div>
                    </div>

                    {clubs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-[3rem] border border-dashed border-charcoal/10 bg-white/50 py-32 text-center shadow-inner">
                            <div className="mb-6 rounded-full bg-charcoal/5 p-8">
                                <Building2 className="h-16 w-16 text-charcoal/20" />
                            </div>
                            <h3 className="text-3xl font-black text-charcoal/40 tracking-tight">NO SQUADS FOUND</h3>
                            <p className="mt-4 max-w-md text-lg font-medium text-charcoal/30">
                                We couldn't find any clubs matching your criteria. Try adjusting your filters or expanding your search.
                            </p>
                            <Link href="/clubs" className="mt-10 rounded-full bg-charcoal px-8 py-4 font-black text-white hover:bg-primary transition-all active:scale-95">
                                BROWSING ALL CLUBS
                            </Link>
                        </div>
                    ) : (
                        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3 xl:gap-16">
                            {clubs.map((club) => (
                                <ClubCard key={club.id} club={club} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Premium CTA: List Your Club */}
            <section className="px-6 py-24 md:py-40">
                <div className="mx-auto max-w-6xl relative">
                    <div className="absolute inset-0 bg-primary blur-[120px] opacity-10 rounded-full" />
                    <div className="relative overflow-hidden rounded-[4rem] bg-charcoal p-12 text-center shadow-2xl md:p-32 border border-white/5">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[100px] -mr-32 -mt-32 rounded-full" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 blur-[100px] -ml-32 -mb-32 rounded-full" />

                        <div className="relative flex justify-center mb-12">
                            <div className="flex h-24 w-24 items-center justify-center rounded-[2.5rem] bg-white shadow-[0_20px_50px_rgba(255,87,34,0.3)]">
                                <Plus className="h-12 w-12 text-primary" />
                            </div>
                        </div>
                        <h2 className="text-4xl font-black tracking-tight text-white md:text-7xl">
                            Run a Squad? <br /> <span className="text-primary italic">Get Listed.</span>
                        </h2>
                        <p className="mx-auto mt-8 max-w-2xl text-xl font-medium leading-relaxed text-white/50">
                            Join India's most curated directory of fitness communities. Increase your visibility, manage your members, and grow your culture.
                        </p>
                        <div className="mt-16 flex flex-wrap items-center justify-center gap-6">
                            <Link href="/contact?type=club" className="rounded-full bg-primary px-12 py-6 text-xl font-black text-white shadow-2xl shadow-primary/40 transition-all hover:bg-white hover:text-charcoal active:scale-95">
                                SUBMIT YOUR CLUB
                            </Link>
                            <Link href="/about" className="rounded-full border border-white/20 bg-white/5 px-12 py-6 text-xl font-black text-white backdrop-blur-md transition-all hover:bg-white/10">
                                LEARN MORE
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
