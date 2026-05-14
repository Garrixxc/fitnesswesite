import { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

/**
 * Dynamic sitemap that lists every published event, club, training plan, and
 * workout program — plus the static hub pages. Without these URLs in the
 * sitemap, Google has no way to discover the bulk of the site's content,
 * which is the #1 reason a brand-new site fails to surface in search.
 *
 * Revalidates every hour so freshly published events appear quickly.
 *
 * If we ever exceed ~50K URLs we'll need to split into multiple sitemaps via
 * `generateSitemaps`, but we're nowhere near that today.
 */
export const revalidate = 3600;

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://athletecult.com';

type SitemapEntry = MetadataRoute.Sitemap[number];

const STATIC_ROUTES: SitemapEntry[] = [
    { url: BASE_URL,                    changeFrequency: 'daily',   priority: 1.0 },
    { url: `${BASE_URL}/events`,        changeFrequency: 'hourly',  priority: 0.9 },
    { url: `${BASE_URL}/clubs`,         changeFrequency: 'daily',   priority: 0.8 },
    { url: `${BASE_URL}/train`,         changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${BASE_URL}/experts`,       changeFrequency: 'weekly',  priority: 0.7 },
    { url: `${BASE_URL}/calculators`,   changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/about`,         changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/contact`,       changeFrequency: 'monthly', priority: 0.4 },
    { url: `${BASE_URL}/privacy`,       changeFrequency: 'yearly',  priority: 0.2 },
    { url: `${BASE_URL}/terms`,         changeFrequency: 'yearly',  priority: 0.2 },
];

// Per-sport landing pages — Google rewards topic clusters
const SPORT_ROUTES: SitemapEntry[] = ['running', 'cycling', 'triathlon', 'swim', 'trek'].map(s => ({
    url: `${BASE_URL}/sport/${s}`,
    changeFrequency: 'daily' as const,
    priority: 0.7,
}));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    // Defensive try/catch — if the DB blip happens at build/revalidate time
    // we still want a valid (smaller) sitemap rather than a 500.
    let dynamicEntries: SitemapEntry[] = [];

    try {
        const [events, clubs, trainingPlans, workoutPrograms] = await Promise.all([
            prisma.event.findMany({
                where:  { status: 'PUBLISHED', deletedAt: null },
                select: { slug: true, updatedAt: true, startDate: true },
                orderBy: { startDate: 'asc' },
                take:   10000,
            }),
            prisma.club.findMany({
                where:  { slug: { not: null } },
                select: { slug: true, updatedAt: true },
                take:   5000,
            }),
            prisma.trainingPlan.findMany({
                select: { slug: true, updatedAt: true },
                take:   2000,
            }).catch(() => [] as { slug: string; updatedAt: Date }[]),
            prisma.workoutProgram.findMany({
                select: { slug: true, updatedAt: true },
                take:   2000,
            }).catch(() => [] as { slug: string; updatedAt: Date }[]),
        ]);

        const eventEntries: SitemapEntry[] = events.map((e) => {
            // Future events change often (registrations, schedule); past events are stable
            const isPast = e.startDate < new Date();
            return {
                url:            `${BASE_URL}/events/${e.slug}`,
                lastModified:   e.updatedAt,
                changeFrequency: isPast ? 'yearly' : 'weekly' as const,
                priority:       isPast ? 0.4 : 0.85,
            };
        });

        const clubEntries: SitemapEntry[] = clubs
            .filter((c) => c.slug != null)
            .map((c) => ({
                url:            `${BASE_URL}/clubs/${c.slug}`,
                lastModified:   c.updatedAt,
                changeFrequency: 'weekly',
                priority:       0.7,
            }));

        const planEntries: SitemapEntry[] = trainingPlans.map((p) => ({
            url:            `${BASE_URL}/training/${p.slug}`,
            lastModified:   p.updatedAt,
            changeFrequency: 'monthly',
            priority:       0.65,
        }));

        const workoutEntries: SitemapEntry[] = workoutPrograms.map((w) => ({
            url:            `${BASE_URL}/workouts/${w.slug}`,
            lastModified:   w.updatedAt,
            changeFrequency: 'monthly',
            priority:       0.55,
        }));

        dynamicEntries = [...eventEntries, ...clubEntries, ...planEntries, ...workoutEntries];
    } catch (err) {
        console.error('[sitemap] Failed to load dynamic entries:', err);
    }

    const now = new Date();
    return [
        ...STATIC_ROUTES.map(r => ({ ...r, lastModified: now })),
        ...SPORT_ROUTES.map(r => ({ ...r, lastModified: now })),
        ...dynamicEntries,
    ];
}
