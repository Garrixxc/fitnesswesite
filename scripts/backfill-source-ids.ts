/**
 * Backfill `sourceId`, `lastSeenAt`, and `contentHash` for IndiaRunning events
 * inserted before the reconciliation pipeline existed.
 *
 * How it identifies which rows to backfill:
 *   - source = 'scraped'
 *   - sourceId IS NULL
 *   - scrapedFromUrl matches https://indiarunning.com/events/<slug>
 *
 * Sets:
 *   sourceId       = "indiarunning:<slug>"
 *   lastSeenAt     = now (so the grace-period archiver doesn't immediately mark
 *                    them stale on the first run)
 *   contentHash    = computed from current row fields, so the next reconcile
 *                    treats it as unchanged unless the source actually changed
 *   missedRunCount = 0
 *
 * Safe to re-run: only touches rows where sourceId IS NULL.
 *
 * Usage: npx tsx scripts/backfill-source-ids.ts [--dry]
 */

import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { PrismaClient } from '../src/generated/client';
import { computeContentHash } from '../src/lib/scrapers/reconcile';
import type { ScrapedEvent } from '../src/lib/scrapers/base';

const prisma = new PrismaClient();
const DRY = process.argv.includes('--dry');

const IR_SLUG_RE = /https?:\/\/(?:www\.)?indiarunning\.com\/events\/([a-zA-Z0-9_-]+)/;

async function main() {
    console.log(`Backfill sourceId for IndiaRunning events${DRY ? ' (DRY RUN)' : ''}\n`);

    const candidates = await prisma.event.findMany({
        where: {
            source:   'scraped',
            sourceId: null,
            OR: [
                { scrapedFromUrl: { contains: 'indiarunning.com/events/' } },
                { externalRegistrationUrl: { contains: 'indiarunning.com/events/' } },
                { organizerUrl: { contains: 'indiarunning.com/events/' } },
            ],
        },
    });

    console.log(`Found ${candidates.length} candidate events\n`);

    let backfilled = 0, skipped = 0, conflict = 0;
    for (const e of candidates) {
        const url   = e.scrapedFromUrl ?? e.externalRegistrationUrl ?? e.organizerUrl ?? '';
        const match = url.match(IR_SLUG_RE);
        const slug  = match?.[1];
        if (!slug) {
            console.log(`[SKIP] ${e.title}: could not extract slug from URLs`);
            skipped++;
            continue;
        }
        const sourceId = `indiarunning:${slug}`;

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
            registrationUrl: e.externalRegistrationUrl ?? url,
            scrapedFromUrl:  e.scrapedFromUrl ?? url,
            organizerName:   e.organizerName ?? 'IndiaRunning',
        };
        const contentHash = computeContentHash(synthetic);

        if (DRY) {
            console.log(`[DRY] ${e.title} -> ${sourceId}`);
        } else {
            await prisma.event.update({
                where: { id: e.id },
                data:  {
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

    console.log(`\nDone. backfilled=${backfilled} skipped=${skipped} conflict=${conflict}`);
}

main()
    .catch(err => { console.error(err); process.exit(1); })
    .finally(() => prisma.$disconnect());
