/**
 * Vercel Cron handler — weekly event scraper
 *
 * Schedule:  every Sunday at 2 am IST (= 20:30 UTC Saturday)
 *            configured in vercel.json: "30 20 * * 6"
 *
 * Auth:      Bearer CRON_SECRET header (set in Vercel env vars)
 *
 * Manual trigger (local):
 *   curl -X GET http://localhost:3000/api/cron/scrape-events \
 *     -H "Authorization: Bearer $CRON_SECRET"
 *
 * All 6 scrapers run through the reconcile pipeline sequentially.
 * Each gets its own ScrapeRun row with per-scraper config (grace runs,
 * sanity thresholds). Slack alerts fire after each run if warranted.
 *
 * Scraped events land in the DB with:
 *   status = 'DRAFT'   ← invisible on the public site
 *   source = 'scraped' ← admin can filter and bulk-publish
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/client';
import { ScrapedEvent, log } from '@/lib/scrapers/base';
import { reconcile, ReconcileResult } from '@/lib/scrapers/reconcile';
import { SCRAPER_CONFIG, ScraperKey } from '@/lib/scrapers/config';
import { notifyScrapeRun } from '@/lib/scrapers/notify';
import { scrapeIndiaRunning }     from '@/lib/scrapers/india-running';
import { scrapeProcam }           from '@/lib/scrapers/procam';
import { scrapeRunizen }          from '@/lib/scrapers/runizen';
import { scrapeBookMyMarathon }   from '@/lib/scrapers/bookmymarathon';
import { scrapeBSFIndia }         from '@/lib/scrapers/bsfindia';
import { scrapeTriathlonBharath } from '@/lib/scrapers/triathlon-bharath';

// Edge runtime not used — we need Node.js fs / DNS for cheerio + fetch
export const runtime = 'nodejs';
export const maxDuration = 300; // 5 min Vercel function limit

// ─── Scraper registry ─────────────────────────────────────────────────────────

interface ScraperEntry {
    key:  ScraperKey;
    name: string;
    run:  () => Promise<ScrapedEvent[]>;
}

const SCRAPERS: ScraperEntry[] = [
    { key: 'indiarunning',     name: 'IndiaRunning',       run: scrapeIndiaRunning     },
    { key: 'procam',           name: 'Procam',             run: scrapeProcam           },
    { key: 'runizen',          name: 'Runizen',            run: scrapeRunizen          },
    { key: 'bookmymarathon',   name: 'BookMyMarathon',     run: scrapeBookMyMarathon   },
    { key: 'bsfindia',         name: 'BSFIndia',           run: scrapeBSFIndia         },
    { key: 'triathlonbharath', name: 'TriathlonBharath',   run: scrapeTriathlonBharath },
];

// ─── Main handler ─────────────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
    // 1. Auth check
    const cronSecret = process.env.CRON_SECRET;
    if (!cronSecret) {
        return NextResponse.json({ error: 'CRON_SECRET not configured' }, { status: 500 });
    }
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const dryRun = req.nextUrl.searchParams.get('dryRun') === 'true';
    const startedAt = new Date();

    log.info('Cron: scrape-events triggered', {
        dryRun,
        startedAt: startedAt.toISOString(),
    });

    const db = new PrismaClient();
    const reconcileResults: Record<string, ReconcileResult> = {};
    const stats = { inserted: 0, updated: 0, archived: 0, errors: 0 };

    try {
        // Run scrapers sequentially — Vercel function memory is finite
        // and sequential execution produces clean, readable logs.
        for (const scraper of SCRAPERS) {
            const config = SCRAPER_CONFIG[scraper.key];

            // Skip disabled scrapers
            if (!config.enabled) {
                log.info(`${scraper.name}: skipped (disabled in config)`);
                continue;
            }

            try {
                // 1. Scrape
                const events = await scraper.run();
                log.info(`${scraper.name}: ${events.length} events to reconcile`);

                // 2. Reconcile with per-scraper config
                const result = await reconcile(db, scraper.key, events, {
                    dryRun,
                    deriveSourceId:  (ev) => ev.sourceLocalId ?? null,
                    sanityMinRatio:  config.sanityMinRatio,
                    graceRuns:       config.graceRuns,
                });

                reconcileResults[scraper.key] = result;
                stats.inserted += result.insertedCount;
                stats.updated  += result.updatedCount + result.unchangedCount;
                stats.archived += result.archivedCount;
                if (result.status === 'FAILED') stats.errors++;

                // 3. Alert if warranted
                await notifyScrapeRun({ source: scraper.name, result });

            } catch (err) {
                log.error(`${scraper.name}: reconcile threw`, { err: String(err) });
                stats.errors++;
            }

            // Check remaining time — warn if approaching the 5-min limit
            const elapsed = Date.now() - startedAt.getTime();
            if (elapsed > 240_000) { // 4 min
                log.warn('Cron: approaching 5-min limit, remaining scrapers may be cut short', {
                    elapsedMs: elapsed,
                    completedScraper: scraper.name,
                });
            }
        }
    } finally {
        await db.$disconnect();
    }

    const durationMs = Date.now() - startedAt.getTime();
    log.info('Cron: scrape-events complete', { ...stats, durationMs });

    return NextResponse.json({
        success:    true,
        dryRun,
        stats,
        reconcile:  reconcileResults,
        durationMs,
        finishedAt: new Date().toISOString(),
    });
}
