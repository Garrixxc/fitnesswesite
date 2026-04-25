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
 * Scraped events land in the DB with:
 *   status = 'DRAFT'   ← invisible on the public site
 *   source = 'scraped' ← admin can filter and bulk-publish
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient, EventSource } from '@/generated/client';
import { ScrapedEvent, log, makeSlug, mirrorImageToS3 } from '@/lib/scrapers/base';
import { reconcile }               from '@/lib/scrapers/reconcile';
import { scrapeIndiaRunning }     from '@/lib/scrapers/india-running';
import { scrapeProcam }           from '@/lib/scrapers/procam';
import { scrapeRunizen }          from '@/lib/scrapers/runizen';
import { scrapeBookMyMarathon }   from '@/lib/scrapers/bookmymarathon';
import { scrapeBSFIndia }         from '@/lib/scrapers/bsfindia';
import { scrapeTriathlonBharath } from '@/lib/scrapers/triathlon-bharath';

// Edge runtime not used — we need Node.js fs / DNS for cheerio + fetch
export const runtime = 'nodejs';
export const maxDuration = 300; // 5 min Vercel function limit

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
    const stats = { inserted: 0, updated: 0, skipped: 0, errors: 0 };
    /** Per-source reconcile summaries (IndiaRunning today; expand as scrapers migrate). */
    const reconcileStats: Record<string, unknown> = {};

    try {
        // ─── IndiaRunning: reconcile pipeline (insert / update / archive by sourceId) ─
        try {
            const events = await scrapeIndiaRunning();
            log.info(`IndiaRunning: ${events.length} events to reconcile`);
            const result = await reconcile(db, 'indiarunning', events, {
                dryRun,
                deriveSourceId: (ev) => ev.sourceLocalId ?? null,
            });
            reconcileStats.indiarunning = result;
            stats.inserted += result.insertedCount;
            stats.updated  += result.updatedCount + result.unchangedCount;
            stats.skipped  += result.archivedCount;     // archived counts as a soft-removal action
            if (result.status === 'FAILED') stats.errors++;
        } catch (err) {
            log.error('IndiaRunning: reconcile threw', { err: String(err) });
            stats.errors++;
        }

        // ─── Legacy path: other 5 scrapers still use naive upsertEvent ─────────────
        // (Migration to reconcile is incremental — see docs/INGESTION_PIPELINE.md)
        const legacyScrapers: Array<{ name: string; run: () => Promise<ScrapedEvent[]> }> = [
            { name: 'Procam',           run: scrapeProcam           },
            { name: 'Runizen',          run: scrapeRunizen          },
            { name: 'BookMyMarathon',   run: scrapeBookMyMarathon   },
            { name: 'BSFIndia',         run: scrapeBSFIndia         },
            { name: 'TriathlonBharath', run: scrapeTriathlonBharath },
        ];

        for (const scraper of legacyScrapers) {
            let events: ScrapedEvent[];
            try {
                events = await scraper.run();
            } catch (err) {
                log.error(`${scraper.name}: uncaught error`, { err: String(err) });
                stats.errors++;
                continue;
            }

            log.info(`${scraper.name}: ${events.length} events to process`);

            for (const ev of events) {
                try {
                    const result = await upsertEvent(db, ev, dryRun);
                    stats[result]++;
                } catch (err) {
                    log.error('upsert failed', { event: ev.name, err: String(err) });
                    stats.errors++;
                }
            }
        }
    } finally {
        await db.$disconnect();
    }

    const durationMs = Date.now() - startedAt.getTime();
    log.info('Cron: scrape-events complete', { ...stats, durationMs });

    return NextResponse.json({
        success:  true,
        dryRun,
        stats,
        reconcile: reconcileStats,
        durationMs,
        finishedAt: new Date().toISOString(),
    });
}

// ─── Dedup + upsert (shared logic, kept in sync with scripts/scrape-events.ts) ─

async function upsertEvent(
    db:     PrismaClient,
    ev:     ScrapedEvent,
    dryRun: boolean,
): Promise<'inserted' | 'updated' | 'skipped'> {
    const nameLower  = ev.name.toLowerCase().trim();
    const startOfDay = new Date(ev.date + 'T00:00:00.000Z');
    const endOfDay   = new Date(ev.date + 'T23:59:59.999Z');

    const existing = await db.event.findFirst({
        where: { startDate: { gte: startOfDay, lte: endOfDay } },
        select: { id: true, title: true, source: true },
    });

    if (existing && existing.title.toLowerCase().trim() === nameLower) {
        if (existing.source === 'manual') {
            log.info('Skipping manually entered event', { title: existing.title });
            return 'skipped';
        }
        if (!dryRun) {
            await db.event.update({
                where: { id: existing.id },
                data:  {
                    externalRegistrationUrl: ev.registrationUrl,
                    scrapedFromUrl:          ev.scrapedFromUrl,
                    lastScrapedAt:           new Date(),
                },
            });
        }
        return 'updated';
    }

    const slug = await uniqueSlug(db, makeSlug(ev.name, ev.date));
    if (!dryRun) {
        // Mirror the image to our own S3 so we're not dependent on external CDNs
        const coverImage = await mirrorImageToS3(ev.coverImage, slug);

        await db.event.create({
            data: {
                slug,
                title:                   ev.name,
                description:             `${ev.name} — ${ev.city}. Source: ${ev.scrapedFromUrl}. Verify before publishing.`,
                sport:                   ev.sportType,
                startDate:               new Date(ev.date + 'T04:00:00.000Z'),
                location:                ev.city,
                city:                    ev.city,
                state:                   ev.state,
                status:                  'DRAFT',
                source:                  'scraped',
                registrationMode:        'EXTERNAL',
                externalRegistrationUrl: ev.registrationUrl,
                organizerName:           ev.organizerName,
                scrapedFromUrl:          ev.scrapedFromUrl,
                lastScrapedAt:           new Date(),
                coverImage:              coverImage ?? null,
                images:                  coverImage ? [coverImage] : [],
            },
        });
    }
    return 'inserted';
}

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
