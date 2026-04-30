/**
 * One-shot scraper runner — same pipeline as /api/cron/scrape-events,
 * but invoked directly so we don't need a running dev server.
 *
 *   npx tsx scripts/run-scrapers.ts            # all scrapers
 *   npx tsx scripts/run-scrapers.ts --dry      # dry-run (no DB writes)
 *   npx tsx scripts/run-scrapers.ts indiarunning procam   # subset
 */
import { PrismaClient } from '../src/generated/client';
import { ScrapedEvent, log } from '../src/lib/scrapers/base';
import { reconcile } from '../src/lib/scrapers/reconcile';
import { SCRAPER_CONFIG, ScraperKey } from '../src/lib/scrapers/config';
import { scrapeIndiaRunning }     from '../src/lib/scrapers/india-running';
import { scrapeProcam }           from '../src/lib/scrapers/procam';
import { scrapeRunizen }          from '../src/lib/scrapers/runizen';
import { scrapeBookMyMarathon }   from '../src/lib/scrapers/bookmymarathon';
import { scrapeBSFIndia }         from '../src/lib/scrapers/bsfindia';
import { scrapeTriathlonBharath } from '../src/lib/scrapers/triathlon-bharath';

const ALL = [
    { key: 'indiarunning'     as ScraperKey, name: 'IndiaRunning',     run: scrapeIndiaRunning     },
    { key: 'procam'           as ScraperKey, name: 'Procam',           run: scrapeProcam           },
    { key: 'runizen'          as ScraperKey, name: 'Runizen',          run: scrapeRunizen          },
    { key: 'bookmymarathon'   as ScraperKey, name: 'BookMyMarathon',   run: scrapeBookMyMarathon   },
    { key: 'bsfindia'         as ScraperKey, name: 'BSFIndia',         run: scrapeBSFIndia         },
    { key: 'triathlonbharath' as ScraperKey, name: 'TriathlonBharath', run: scrapeTriathlonBharath },
];

async function main() {
    const args = process.argv.slice(2);
    const dryRun = args.includes('--dry');
    const filter = args.filter(a => !a.startsWith('--'));
    const scrapers = filter.length ? ALL.filter(s => filter.includes(s.key)) : ALL;

    console.log(`🕷  Running ${scrapers.length} scraper(s)${dryRun ? ' [DRY-RUN]' : ''}: ${scrapers.map(s => s.name).join(', ')}\n`);

    const db = new PrismaClient();
    const totals = { inserted: 0, updated: 0, archived: 0, unchanged: 0, errors: 0 };

    for (const s of scrapers) {
        const t0 = Date.now();
        console.log(`──── ${s.name} ────`);
        try {
            const events: ScrapedEvent[] = await s.run();
            console.log(`   scraped: ${events.length} events`);

            const cfg = SCRAPER_CONFIG[s.key];
            const result = await reconcile(db, s.key, events, {
                dryRun,
                deriveSourceId: (ev) => ev.sourceLocalId ?? null,
                sanityMinRatio: cfg.sanityMinRatio,
                graceRuns:      cfg.graceRuns,
            });

            totals.inserted  += result.insertedCount  ?? 0;
            totals.updated   += result.updatedCount   ?? 0;
            totals.archived  += result.archivedCount  ?? 0;
            totals.unchanged += result.unchangedCount ?? 0;

            console.log(`   reconciled: +${result.insertedCount ?? 0}  ↻${result.updatedCount ?? 0}  ⏸${result.archivedCount ?? 0}  =${result.unchangedCount ?? 0}  (${((Date.now()-t0)/1000).toFixed(1)}s)`);
            if (result.abortReason) console.log(`   ⚠ aborted: ${result.abortReason}`);
        } catch (err) {
            totals.errors++;
            console.error(`   ❌ ${s.name} failed:`, err instanceof Error ? err.message : err);
        }
        console.log();
    }

    console.log('═══ TOTAL ═══');
    console.log(`  + inserted:  ${totals.inserted}`);
    console.log(`  ↻ updated:   ${totals.updated}`);
    console.log(`  ⏸ archived:  ${totals.archived}`);
    console.log(`  = unchanged: ${totals.unchanged}`);
    if (totals.errors) console.log(`  ❌ errors:    ${totals.errors}`);

    await db.$disconnect();
}

main().catch((e) => { console.error(e); process.exit(1); });
