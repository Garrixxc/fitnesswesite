/**
 * Reconciliation engine for scraped events.
 *
 * Lifecycle per source per cron run:
 *   1. startRun(source)       → creates a ScrapeRun row (status=RUNNING)
 *   2. stage(events)          → writes raw payloads to ScrapedEventStaging
 *   3. sanityCheck()          → aborts run if scrapedCount < 50% of last SUCCESS run
 *   4. apply()                → upserts events by sourceId, archives stale rows
 *   5. finishRun(SUCCESS)     → stamps finishedAt + counters
 *
 * Safety guarantees:
 * - Manual events (source=manual) are NEVER touched, even if their sourceId collides.
 * - contentHash skips no-op writes (cheap idempotency).
 * - Stale events are SOFT-archived (status=ARCHIVED) — never hard-deleted.
 * - Grace period (default 3 missed runs) prevents flicker from transient outages.
 * - Sanity check aborts the entire run before any DB writes if the source returned
 *   suspiciously few events vs the last successful baseline (catches CDN errors,
 *   layout changes, captcha pages).
 */

import { createHash } from 'crypto';
import type { PrismaClient, Prisma } from '@/generated/client';
import { ScrapedEvent, log, mirrorImageToS3 } from './base';

// ─── Tunable policy ───────────────────────────────────────────────────────────

export const RECONCILE_POLICY = {
    /** Abort run if scraped count is below this fraction of last SUCCESS baseline. */
    minRatioVsLastRun: 0.5,
    /** Skip sanity check entirely if last successful run had fewer events than this. */
    sanityCheckMinBaseline: 5,
    /** Archive an event after it's missed this many consecutive runs. */
    archiveAfterMissedRuns: 3,
} as const;

// ─── Hashing ──────────────────────────────────────────────────────────────────

/**
 * Stable SHA256 over the meaningful fields of a ScrapedEvent.
 * Excludes `coverImage` (CDN URLs rotate) and any non-deterministic fields.
 * Sorting keys ensures hash is invariant to JSON key order.
 */
export function computeContentHash(ev: ScrapedEvent): string {
    const canonical = {
        name:            ev.name.trim(),
        date:            ev.date,
        city:            ev.city.trim().toLowerCase(),
        state:           ev.state?.trim().toLowerCase() ?? null,
        sportType:       ev.sportType,
        distanceKm:      ev.distanceKm ?? null,
        registrationUrl: ev.registrationUrl,
        organizerName:   ev.organizerName?.trim() ?? null,
    };
    const json = JSON.stringify(canonical, Object.keys(canonical).sort());
    return createHash('sha256').update(json).digest('hex');
}

// ─── Reconciliation runner ────────────────────────────────────────────────────

export interface ReconcileResult {
    runId:           string;
    status:          'SUCCESS' | 'ABORTED' | 'FAILED';
    scrapedCount:    number;
    insertedCount:   number;
    updatedCount:    number;
    unchangedCount:  number;
    archivedCount:   number;
    missedCount:     number;
    abortReason?:    string;
}

/**
 * Fields that are gated behind PendingChange approval.
 * When these differ between the scraped event and the existing DB row,
 * a PendingChange row is created instead of auto-applying the update.
 * Other fields still auto-apply immediately.
 */
const GATED_FIELDS = ['startDate', 'externalRegistrationUrl'] as const;

/** Structured audit log persisted to ScrapeRun.log */
interface RunLogEntry { sourceId: string; title: string }
interface RunLogPendingEntry { id: string; sourceId: string; field: string }
interface RunLog {
    inserted:       RunLogEntry[];
    updated:        Array<RunLogEntry & { fields: string[] }>;
    archived:       RunLogEntry[];
    pendingChanges: RunLogPendingEntry[];
}

/**
 * Reconcile a batch of scraped events for one source.
 *
 * @param db       Prisma client (caller owns lifecycle)
 * @param source   Short identifier, e.g. "indiarunning". Becomes the prefix for sourceId.
 * @param events   ScrapedEvent[] — every entry MUST carry a meaningful identifier suitable
 *                 for namespacing into sourceId (we derive it via deriveSourceId below).
 * @param dryRun   If true, no DB writes; counters reflect what would have happened.
 */
export async function reconcile(
    db:     PrismaClient,
    source: string,
    events: ScrapedEvent[],
    opts:   {
        dryRun?: boolean;
        deriveSourceId: (ev: ScrapedEvent) => string | null;
        /** Override RECONCILE_POLICY.minRatioVsLastRun for this source. */
        sanityMinRatio?: number;
        /** Override RECONCILE_POLICY.archiveAfterMissedRuns for this source. */
        graceRuns?: number;
    },
): Promise<ReconcileResult> {
    const dryRun = opts.dryRun ?? false;

    // 1. Open the run row
    const run = await db.scrapeRun.create({
        data: { source, status: 'RUNNING', dryRun },
    });

    const result: ReconcileResult = {
        runId:          run.id,
        status:         'SUCCESS',
        scrapedCount:   0,
        insertedCount:  0,
        updatedCount:   0,
        unchangedCount: 0,
        archivedCount:  0,
        missedCount:    0,
    };

    try {
        // 2. Build staging payloads, skipping rows without a derivable sourceId
        type Staged = { sourceId: string; ev: ScrapedEvent; contentHash: string };
        const staged: Staged[] = [];
        for (const ev of events) {
            const localId = opts.deriveSourceId(ev);
            if (!localId) {
                log.warn('reconcile: skipping event with no derivable sourceId', { source, name: ev.name });
                continue;
            }
            const sourceId = `${source}:${localId}`;
            staged.push({ sourceId, ev, contentHash: computeContentHash(ev) });
        }

        // Deduplicate within this batch (last-wins); upstream may emit dupes
        const dedup = new Map<string, Staged>();
        for (const s of staged) dedup.set(s.sourceId, s);
        const batch = Array.from(dedup.values());
        result.scrapedCount = batch.length;

        // Persist staging rows for audit/replay (always, even on abort — useful for forensics)
        if (batch.length > 0) {
            await db.scrapedEventStaging.createMany({
                data: batch.map(s => ({
                    runId:       run.id,
                    sourceId:    s.sourceId,
                    source,
                    payload:     s.ev as unknown as Prisma.InputJsonValue,
                    contentHash: s.contentHash,
                })),
                skipDuplicates: true,
            });
        }

        // 3. Sanity check vs last SUCCESS baseline
        const lastOk = await db.scrapeRun.findFirst({
            where:   { source, status: 'SUCCESS', dryRun: false },
            orderBy: { startedAt: 'desc' },
            select:  { scrapedCount: true, startedAt: true },
        });
        if (
            lastOk
            && lastOk.scrapedCount >= RECONCILE_POLICY.sanityCheckMinBaseline
            && batch.length < lastOk.scrapedCount * (opts.sanityMinRatio ?? RECONCILE_POLICY.minRatioVsLastRun)
        ) {
            const minRatio = opts.sanityMinRatio ?? RECONCILE_POLICY.minRatioVsLastRun;
            const reason = `Sanity check failed: scraped ${batch.length} < ${minRatio * 100}% of last baseline ${lastOk.scrapedCount} (from ${lastOk.startedAt.toISOString()})`;
            log.warn('reconcile: ABORT', { source, reason });
            result.status = 'ABORTED';
            result.abortReason = reason;
            await db.scrapeRun.update({
                where: { id: run.id },
                data:  {
                    status:       'ABORTED',
                    finishedAt:   new Date(),
                    scrapedCount: result.scrapedCount,
                    abortReason:  reason,
                },
            });
            return result;
        }

        // 4. Apply changes
        const runLog: RunLog = { inserted: [], updated: [], archived: [], pendingChanges: [] };
        const seenSourceIds = new Set<string>();
        for (const s of batch) {
            seenSourceIds.add(s.sourceId);
            const existing = await db.event.findUnique({
                where:  { sourceId: s.sourceId },
                select: {
                    id: true, source: true, contentHash: true, status: true, slug: true,
                    startDate: true, externalRegistrationUrl: true,
                },
            });

            if (existing) {
                // Never touch manually-created events even if sourceId collides
                if (existing.source === 'manual') {
                    log.info('reconcile: skipping manual event with matching sourceId', {
                        sourceId: s.sourceId,
                    });
                    continue;
                }
                if (existing.contentHash === s.contentHash && existing.status !== 'ARCHIVED') {
                    // No-op update — just refresh lastSeenAt + clear missed counter
                    if (!dryRun) {
                        await db.event.update({
                            where: { id: existing.id },
                            data:  { lastSeenAt: new Date(), missedRunCount: 0 },
                        });
                    }
                    result.unchangedCount++;
                    continue;
                }
                // Content changed OR re-surfaced after archive: update fields
                // Detect gated field diffs → create PendingChange rows
                const proposedStartDate = new Date(s.ev.date + 'T04:00:00.000Z');
                const proposedRegUrl    = s.ev.registrationUrl;
                const gatedDiffs: Array<{ field: string; oldValue: Prisma.InputJsonValue; newValue: Prisma.InputJsonValue }> = [];

                if (existing.startDate.getTime() !== proposedStartDate.getTime()) {
                    gatedDiffs.push({
                        field:    'startDate',
                        oldValue: existing.startDate.toISOString() as Prisma.InputJsonValue,
                        newValue: proposedStartDate.toISOString() as Prisma.InputJsonValue,
                    });
                }
                if ((existing.externalRegistrationUrl ?? '') !== proposedRegUrl) {
                    gatedDiffs.push({
                        field:    'externalRegistrationUrl',
                        oldValue: (existing.externalRegistrationUrl ?? null) as Prisma.InputJsonValue,
                        newValue: proposedRegUrl as Prisma.InputJsonValue,
                    });
                }

                // Write PendingChange rows for gated diffs
                if (!dryRun && gatedDiffs.length > 0) {
                    for (const diff of gatedDiffs) {
                        const pc = await db.pendingChange.create({
                            data: {
                                eventId:  existing.id,
                                scraper:  source,
                                runId:    run.id,
                                field:    diff.field,
                                oldValue: diff.oldValue,
                                newValue: diff.newValue,
                            },
                        });
                        runLog.pendingChanges.push({
                            id: pc.id, sourceId: s.sourceId, field: diff.field,
                        });
                        log.info('reconcile: created PendingChange', {
                            source, sourceId: s.sourceId, field: diff.field, pendingChangeId: pc.id,
                        });
                    }
                }

                // Build update payload but EXCLUDE gated fields that have diffs
                if (!dryRun) {
                    const payload = buildUpdatePayload(s.ev, s.contentHash, existing.status === 'ARCHIVED');
                    // Remove gated fields from auto-apply if they have pending changes
                    const gatedFieldNames = new Set(gatedDiffs.map(d => d.field));
                    for (const f of gatedFieldNames) {
                        delete payload[f];
                    }
                    await db.event.update({
                        where: { id: existing.id },
                        data:  payload,
                    });
                }
                const updatedFields = Object.keys(buildUpdatePayload(s.ev, s.contentHash, false))
                    .filter(f => !['contentHash', 'lastScrapedAt', 'lastSeenAt', 'missedRunCount'].includes(f));
                runLog.updated.push({ sourceId: s.sourceId, title: s.ev.name, fields: updatedFields });
                result.updatedCount++;
            } else {
                // New event — insert as DRAFT (admin reviews before publish)
                if (!dryRun) {
                    const slug = await uniqueSlug(db, makeSlugFromEvent(s.ev));
                    const cover = await mirrorImageToS3(s.ev.coverImage, slug);
                    await db.event.create({
                        data: buildInsertPayload(s.ev, s.sourceId, s.contentHash, slug, cover),
                    });
                }
                runLog.inserted.push({ sourceId: s.sourceId, title: s.ev.name });
                result.insertedCount++;
            }
        }

        // 5. Stale handling — bump missedRunCount, archive past threshold
        // TODO: Milestone 4 — sourcePriority from config.ts would slot in here
        //       to resolve cross-source duplicates (lower priority wins).
        const liveOurs = await db.event.findMany({
            where:  { source: 'scraped', sourceId: { startsWith: `${source}:` } },
            select: { id: true, sourceId: true, status: true, missedRunCount: true, title: true },
        });
        for (const ev of liveOurs) {
            if (ev.sourceId && seenSourceIds.has(ev.sourceId)) continue;
            result.missedCount++;
            const next = ev.missedRunCount + 1;
            const archiveThreshold = opts.graceRuns ?? RECONCILE_POLICY.archiveAfterMissedRuns;
            const shouldArchive = next >= archiveThreshold
                                  && ev.status !== 'ARCHIVED';
            if (!dryRun) {
                await db.event.update({
                    where: { id: ev.id },
                    data:  shouldArchive
                        ? { missedRunCount: next, status: 'ARCHIVED' }
                        : { missedRunCount: next },
                });
            }
            if (shouldArchive) {
                result.archivedCount++;
                runLog.archived.push({ sourceId: ev.sourceId ?? '', title: ev.title });
                log.info('reconcile: archived stale event', {
                    source, sourceId: ev.sourceId, title: ev.title,
                });
            }
        }

        // 6. Close out run
        await db.scrapeRun.update({
            where: { id: run.id },
            data:  {
                status:         'SUCCESS',
                finishedAt:     new Date(),
                scrapedCount:   result.scrapedCount,
                insertedCount:  result.insertedCount,
                updatedCount:   result.updatedCount,
                unchangedCount: result.unchangedCount,
                archivedCount:  result.archivedCount,
                missedCount:    result.missedCount,
                log:            runLog as unknown as Prisma.InputJsonValue,
            },
        });
        return result;
    } catch (err) {
        result.status = 'FAILED';
        result.abortReason = String(err);
        await db.scrapeRun.update({
            where: { id: run.id },
            data:  {
                status:      'FAILED',
                finishedAt:  new Date(),
                abortReason: result.abortReason,
            },
        });
        log.error('reconcile: FAILED', { source, err: String(err) });
        throw err;
    }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Build a clean, human-readable description from scraped fields.
 * No source URLs, no internal "verify before publishing" notes — those
 * leaked to public detail pages and looked broken. Admins can still see
 * the raw scrapedFromUrl on the event row when reviewing drafts.
 */
function generateDescription(ev: {
    name:           string;
    city:           string;
    state?:         string;
    sportType:      ScrapedEvent['sportType'];
    date:           string;
    distanceKm?:    number;
    organizerName?: string;
}): string {
    const where = [ev.city, ev.state].filter(Boolean).join(', ');
    const dateStr = (() => {
        try {
            return new Date(ev.date + 'T04:00:00.000Z').toLocaleDateString('en-IN', {
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
            });
        } catch { return ev.date; }
    })();

    const opener: Record<ScrapedEvent['sportType'], string> = {
        RUN:       `Lace up for ${ev.name} — a running event coming to ${where} on ${dateStr}.`,
        CYCLING:   `Saddle up for ${ev.name} — a cycling event in ${where} on ${dateStr}.`,
        TRIATHLON: `Swim, bike, run. ${ev.name} brings triathlon to ${where} on ${dateStr}.`,
        SWIM:      `${ev.name} is an open-water swim event in ${where} on ${dateStr}.`,
        TREK:      `Hit the trail at ${ev.name} — a trek in ${where} on ${dateStr}.`,
        OTHER:     `${ev.name} is a fitness event in ${where} on ${dateStr}.`,
    };

    const lines = [opener[ev.sportType]];

    if (ev.distanceKm) {
        lines.push(`Featured distance: ${ev.distanceKm}K. Multiple categories may be available — check the registration page for details.`);
    }

    if (ev.organizerName) {
        lines.push(`Hosted by ${ev.organizerName}. Registration is open via the organizer's website.`);
    } else {
        lines.push(`Registration is open via the organizer's website.`);
    }

    return lines.join('\n\n');
}

function buildInsertPayload(
    ev:          ScrapedEvent,
    sourceId:    string,
    contentHash: string,
    slug:        string,
    coverImage:  string | undefined,
) {
    return {
        slug,
        title:                   ev.name,
        description:             generateDescription(ev),
        sport:                   ev.sportType,
        startDate:               new Date(ev.date + 'T04:00:00.000Z'),
        location:                ev.city,
        city:                    ev.city,
        state:                   ev.state,
        status:                  'DRAFT' as const,
        source:                  'scraped' as const,
        registrationMode:        'EXTERNAL' as const,
        externalRegistrationUrl: ev.registrationUrl,
        organizerName:           ev.organizerName,
        scrapedFromUrl:          ev.scrapedFromUrl,
        lastScrapedAt:           new Date(),
        coverImage:              coverImage ?? null,
        images:                  coverImage ? [coverImage] : [],
        sourceId,
        contentHash,
        lastSeenAt:              new Date(),
        missedRunCount:          0,
    };
}

function buildUpdatePayload(
    ev:                ScrapedEvent,
    contentHash:       string,
    resurrectArchived: boolean,
) {
    const data: Record<string, unknown> = {
        title:                   ev.name,
        startDate:               new Date(ev.date + 'T04:00:00.000Z'),
        city:                    ev.city,
        state:                   ev.state,
        externalRegistrationUrl: ev.registrationUrl,
        organizerName:           ev.organizerName,
        scrapedFromUrl:          ev.scrapedFromUrl,
        lastScrapedAt:           new Date(),
        contentHash,
        lastSeenAt:              new Date(),
        missedRunCount:          0,
    };
    // If event was previously archived but is back on the source, flip to DRAFT
    // for admin re-review (don't auto-republish).
    if (resurrectArchived) data.status = 'DRAFT';
    return data;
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

function makeSlugFromEvent(ev: ScrapedEvent): string {
    const base = ev.name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .substring(0, 60);
    const d = ev.date.replace(/-/g, '').substring(0, 8);
    return `${base}-${d}`;
}
