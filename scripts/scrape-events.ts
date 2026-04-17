/**
 * AthleteCult event scraper — main entry point
 *
 * Run manually:
 *   npx tsx scripts/scrape-events.ts
 *   npx tsx scripts/scrape-events.ts --dry-run   (no DB writes)
 *
 * Scheduled via Vercel Cron:
 *   POST /api/cron/scrape-events   (see src/app/api/cron/scrape-events/route.ts)
 *
 * What this does:
 *   1. Calls each registered scraper
 *   2. Deduplicates against the database (name + date, case-insensitive)
 *   3. Skips events manually entered by the team
 *   4. Inserts new events with status=DRAFT + source=scraped (requires approval)
 *   5. Updates existing scraped events with fresh metadata
 */

import { PrismaClient, EventSource } from '../src/generated/client/index.js';
import { ScrapedEvent, log, makeSlug } from '../src/lib/scrapers/base.js';
import { scrapeIndiaRunning }    from '../src/lib/scrapers/india-running.js';
import { scrapeProcam }          from '../src/lib/scrapers/procam.js';
import { scrapeRunizen }         from '../src/lib/scrapers/runizen.js';
import { scrapeBookMyMarathon }  from '../src/lib/scrapers/bookmymarathon.js';
import { scrapeBSFIndia }        from '../src/lib/scrapers/bsfindia.js';
import { scrapeTriathlonBharath } from '../src/lib/scrapers/triathlon-bharath.js';

// ─── Config ───────────────────────────────────────────────────────────────────

const DRY_RUN = process.argv.includes('--dry-run');

if (DRY_RUN) log.info('DRY RUN mode — no database writes will be made');

// ─── Scrapers registry ────────────────────────────────────────────────────────

const SCRAPERS: Array<{
    name:   string;
    run:    () => Promise<ScrapedEvent[]>;
}> = [
    { name: 'IndiaRunning',     run: scrapeIndiaRunning     },
    { name: 'Procam',           run: scrapeProcam           },
    { name: 'Runizen',          run: scrapeRunizen          },
    { name: 'BookMyMarathon',   run: scrapeBookMyMarathon   },
    { name: 'BSFIndia',         run: scrapeBSFIndia         },
    { name: 'TriathlonBharath', run: scrapeTriathlonBharath },
];

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
    const startedAt = new Date();
    log.info('Scraper run starting', { startedAt: startedAt.toISOString(), dryRun: DRY_RUN });

    const db = new PrismaClient();

    try {
        const stats = { inserted: 0, updated: 0, skipped: 0, errors: 0 };

        for (const scraper of SCRAPERS) {
            log.info(`Running scraper: ${scraper.name}`);

            let events: ScrapedEvent[];
            try {
                events = await scraper.run();
            } catch (err) {
                log.error(`${scraper.name}: uncaught error`, { err: String(err) });
                stats.errors++;
                continue;
            }

            log.info(`${scraper.name}: ${events.length} events returned`);

            for (const ev of events) {
                try {
                    const result = await upsertEvent(db, ev, DRY_RUN);
                    stats[result]++;
                } catch (err) {
                    log.error('upsert failed', { event: ev.name, err: String(err) });
                    stats.errors++;
                }
            }
        }

        const finishedAt = new Date();
        const durationMs = finishedAt.getTime() - startedAt.getTime();

        log.info('Scraper run complete', {
            ...stats,
            durationMs,
            finishedAt: finishedAt.toISOString(),
        });

        return { success: true, stats, durationMs };
    } finally {
        await db.$disconnect();
    }
}

// ─── Deduplication + upsert ───────────────────────────────────────────────────

async function upsertEvent(
    db:      PrismaClient,
    ev:      ScrapedEvent,
    dryRun:  boolean,
): Promise<'inserted' | 'updated' | 'skipped'> {
    const nameLower = ev.name.toLowerCase().trim();

    // Find existing event by case-insensitive name + same calendar day
    const startOfDay = new Date(ev.date + 'T00:00:00.000Z');
    const endOfDay   = new Date(ev.date + 'T23:59:59.999Z');

    const existing = await db.event.findFirst({
        where: {
            startDate: { gte: startOfDay, lte: endOfDay },
        },
        select: { id: true, title: true, source: true, slug: true, coverImage: true },
    });

    if (existing) {
        const existingNameLower = existing.title.toLowerCase().trim();
        if (existingNameLower === nameLower) {
            // Exact match on name + date
            if (existing.source === 'manual') {
                log.info('Skipping: manually entered event already exists', {
                    title: existing.title,
                });
                return 'skipped';
            }

            // Scraped/submitted — update with fresh metadata
            log.info('Updating existing scraped event', { title: existing.title });
            if (!dryRun) {
                await db.event.update({
                    where: { id: existing.id },
                    data:  {
                        externalRegistrationUrl: ev.registrationUrl,
                        scrapedFromUrl:          ev.scrapedFromUrl,
                        lastScrapedAt:           new Date(),
                        organizerName:           ev.organizerName ?? existing.title,
                        // Only set coverImage if not already populated
                        ...(ev.coverImage && !existing.coverImage
                            ? { coverImage: ev.coverImage }
                            : {}),
                    },
                });
            }
            return 'updated';
        }
    }

    // New event — insert as DRAFT, source=scraped (requires admin approval)
    const slug      = await uniqueSlug(db, makeSlug(ev.name, ev.date));
    const startDate = new Date(ev.date + 'T04:00:00.000Z'); // 4am UTC ≈ 9:30am IST

    const payload = {
        slug,
        title:                  ev.name,
        description:            `${ev.name} — ${ev.city}. Registered via IndiaRunning / Procam. Verify details before publishing.`,
        sport:                  ev.sportType,
        startDate,
        location:               ev.city,
        city:                   ev.city,
        state:                  ev.state,
        status:                 'DRAFT' as const,
        source:                 'scraped' as const,
        registrationMode:       'EXTERNAL' as const,
        externalRegistrationUrl: ev.registrationUrl,
        organizerName:          ev.organizerName,
        scrapedFromUrl:         ev.scrapedFromUrl,
        lastScrapedAt:          new Date(),
        ...(ev.coverImage ? { coverImage: ev.coverImage } : {}),
    };

    log.info('Inserting new event', { title: ev.name, date: ev.date, city: ev.city });

    if (!dryRun) {
        await db.event.create({ data: payload });
    }

    return 'inserted';
}

/** Ensures slug uniqueness by appending a numeric suffix when needed. */
async function uniqueSlug(db: PrismaClient, base: string): Promise<string> {
    let candidate = base;
    let attempt   = 0;
    while (true) {
        const conflict = await db.event.findUnique({ where: { slug: candidate }, select: { id: true } });
        if (!conflict) return candidate;
        attempt++;
        candidate = `${base}-${attempt}`;
    }
}

// ─── Run ─────────────────────────────────────────────────────────────────────

main().then(result => {
    log.info('Done', result);
    process.exit(0);
}).catch(err => {
    log.error('Fatal error', { err: String(err) });
    process.exit(1);
});
