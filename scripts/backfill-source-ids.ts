/**
 * Backfill `sourceId`, `lastSeenAt`, `contentHash`, and `missedRunCount`
 * for scraped events that predate the reconciliation pipeline.
 *
 * Supports all 6 scrapers. Run with --scraper=<key> to target one source,
 * or --scraper=all to backfill all sources sequentially.
 *
 * How it works:
 *   1. Finds events where source='scraped', sourceId IS NULL, and
 *      scrapedFromUrl / externalRegistrationUrl matches the source's domain.
 *   2. Extracts a slug from the URL using source-specific logic.
 *   3. Sets sourceId, contentHash, lastSeenAt, missedRunCount=0.
 *
 * Safe to re-run: only touches rows where sourceId IS NULL.
 *
 * Usage:
 *   npx tsx scripts/backfill-source-ids.ts --scraper=procam --dry     # preview
 *   npx tsx scripts/backfill-source-ids.ts --scraper=procam           # apply
 *   npx tsx scripts/backfill-source-ids.ts --scraper=all              # all sources
 *   npx tsx scripts/backfill-source-ids.ts --scraper=all --dry        # preview all
 */

import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { PrismaClient } from '../src/generated/client';
import { computeContentHash } from '../src/lib/scrapers/reconcile';
import type { ScrapedEvent } from '../src/lib/scrapers/base';
import type { ScraperKey } from '../src/lib/scrapers/config';

const prisma = new PrismaClient();
const DRY = process.argv.includes('--dry');

const scraperArg = process.argv.find(a => a.startsWith('--scraper='));
if (!scraperArg) {
    console.error('Usage: npx tsx scripts/backfill-source-ids.ts --scraper=<key|all> [--dry]');
    console.error('Keys: indiarunning, procam, runizen, bookmymarathon, bsfindia, triathlonbharath, all');
    process.exit(1);
}
const scraperValue = scraperArg.split('=')[1];

// ─── Per-source configuration ─────────────────────────────────────────────────

interface SourceBackfill {
    key:          ScraperKey;
    /** Prisma OR conditions to find candidate events by URL. */
    urlFilters:   Array<{ scrapedFromUrl?: { contains: string }; externalRegistrationUrl?: { contains: string }; organizerUrl?: { contains: string } }>;
    /** Extract a local slug from an event's URLs. Returns null if no slug found. */
    extractSlug:  (urls: { scrapedFromUrl: string; externalRegistrationUrl: string; organizerUrl: string }) => string | null;
}

const IR_SLUG_RE = /https?:\/\/(?:www\.)?indiarunning\.com\/events\/([a-zA-Z0-9_-]+)/;
const PROCAM_SUBDOMAIN_RE = /https?:\/\/([a-z0-9-]+)\.procam\.in/i;

/** Extract the last meaningful path segment from a URL. */
function extractPathSlug(url: string): string | null {
    if (!url) return null;
    try {
        const pathname = new URL(url).pathname;
        const segments = pathname.split('/').filter(Boolean);
        const slug = segments[segments.length - 1];
        return slug && slug.length > 2 ? slug : null;
    } catch {
        return null;
    }
}

const SOURCES: SourceBackfill[] = [
    {
        key: 'indiarunning',
        urlFilters: [
            { scrapedFromUrl: { contains: 'indiarunning.com/events/' } },
            { externalRegistrationUrl: { contains: 'indiarunning.com/events/' } },
            { organizerUrl: { contains: 'indiarunning.com/events/' } },
        ],
        extractSlug: (urls) => {
            const url = urls.scrapedFromUrl || urls.externalRegistrationUrl || urls.organizerUrl;
            const match = url.match(IR_SLUG_RE);
            return match?.[1] ?? null;
        },
    },
    {
        key: 'procam',
        urlFilters: [
            { scrapedFromUrl: { contains: '.procam.in' } },
            { externalRegistrationUrl: { contains: '.procam.in' } },
        ],
        extractSlug: (urls) => {
            const url = urls.scrapedFromUrl || urls.externalRegistrationUrl;
            const match = url.match(PROCAM_SUBDOMAIN_RE);
            return match?.[1] ?? null;
        },
    },
    {
        key: 'runizen',
        urlFilters: [
            { scrapedFromUrl: { contains: 'runizen.com' } },
            { externalRegistrationUrl: { contains: 'runizen.com' } },
        ],
        extractSlug: (urls) => {
            const url = urls.externalRegistrationUrl || urls.scrapedFromUrl;
            return extractPathSlug(url);
        },
    },
    {
        key: 'bookmymarathon',
        urlFilters: [
            { scrapedFromUrl: { contains: 'bookmymarathon.com' } },
            { externalRegistrationUrl: { contains: 'bookmymarathon.com' } },
        ],
        extractSlug: (urls) => {
            const url = urls.externalRegistrationUrl || urls.scrapedFromUrl;
            return extractPathSlug(url);
        },
    },
    {
        key: 'bsfindia',
        urlFilters: [
            { scrapedFromUrl: { contains: 'bsfindia.com' } },
            { externalRegistrationUrl: { contains: 'bsfindia.com' } },
        ],
        extractSlug: (urls) => {
            const url = urls.externalRegistrationUrl || urls.scrapedFromUrl;
            return extractPathSlug(url);
        },
    },
    {
        key: 'triathlonbharath',
        urlFilters: [
            { scrapedFromUrl: { contains: 'triathlonbharath.com' } },
            { externalRegistrationUrl: { contains: 'triathlonbharath.com' } },
        ],
        extractSlug: (urls) => {
            const url = urls.externalRegistrationUrl || urls.scrapedFromUrl;
            return extractPathSlug(url);
        },
    },
];

// ─── Main ─────────────────────────────────────────────────────────────────────

async function backfillSource(src: SourceBackfill): Promise<{ backfilled: number; skipped: number; conflict: number }> {
    console.log(`\n${'─'.repeat(60)}`);
    console.log(`Backfilling sourceId for ${src.key}${DRY ? ' (DRY RUN)' : ''}`);
    console.log('─'.repeat(60));

    const candidates = await prisma.event.findMany({
        where: {
            source:   'scraped',
            sourceId: null,
            OR: src.urlFilters,
        },
    });

    console.log(`Found ${candidates.length} candidate events\n`);

    let backfilled = 0, skipped = 0, conflict = 0;

    for (const e of candidates) {
        const urls = {
            scrapedFromUrl:          e.scrapedFromUrl ?? '',
            externalRegistrationUrl: e.externalRegistrationUrl ?? '',
            organizerUrl:            e.organizerUrl ?? '',
        };
        const slug = src.extractSlug(urls);
        if (!slug) {
            console.log(`[SKIP] ${e.title}: could not extract slug from URLs`);
            skipped++;
            continue;
        }

        const sourceId = `${src.key}:${slug}`;

        // Avoid clobbering an already-claimed sourceId
        const existing = await prisma.event.findUnique({ where: { sourceId } });
        if (existing && existing.id !== e.id) {
            console.log(`[CONFLICT] ${e.title}: sourceId ${sourceId} already on event ${existing.id}`);
            conflict++;
            continue;
        }

        // Synthesize a ScrapedEvent-shaped object from current row to compute hash
        const synthetic: ScrapedEvent = {
            name:            e.title,
            date:            e.startDate.toISOString().substring(0, 10),
            city:            e.city ?? 'India',
            state:           e.state ?? undefined,
            sportType:       e.sport,
            registrationUrl: e.externalRegistrationUrl ?? urls.scrapedFromUrl,
            scrapedFromUrl:  e.scrapedFromUrl ?? urls.externalRegistrationUrl,
            organizerName:   e.organizerName ?? undefined,
        };
        const contentHash = computeContentHash(synthetic);

        if (DRY) {
            console.log(`[DRY] ${e.title} -> ${sourceId}`);
        } else {
            await prisma.event.update({
                where: { id: e.id },
                data: {
                    sourceId,
                    contentHash,
                    lastSeenAt:     new Date(),
                    missedRunCount: 0,
                },
            });
            console.log(`[OK]  ${e.title} -> ${sourceId}`);
        }
        backfilled++;
    }

    return { backfilled, skipped, conflict };
}

async function main() {
    const targets = scraperValue === 'all'
        ? SOURCES
        : SOURCES.filter(s => s.key === scraperValue);

    if (targets.length === 0) {
        console.error(`Unknown scraper: ${scraperValue}`);
        console.error('Valid keys: indiarunning, procam, runizen, bookmymarathon, bsfindia, triathlonbharath, all');
        process.exit(1);
    }

    const totals = { backfilled: 0, skipped: 0, conflict: 0 };

    for (const src of targets) {
        const result = await backfillSource(src);
        totals.backfilled += result.backfilled;
        totals.skipped    += result.skipped;
        totals.conflict   += result.conflict;
    }

    console.log(`\n${'═'.repeat(60)}`);
    console.log(`TOTAL: backfilled=${totals.backfilled} skipped=${totals.skipped} conflict=${totals.conflict}`);
    console.log('═'.repeat(60));
}

main()
    .catch(err => { console.error(err); process.exit(1); })
    .finally(() => prisma.$disconnect());
