/**
 * Vercel Cron handler — daily Event lifecycle transitions
 *
 * Schedule:  every day at 02:30 UTC (= 8:00 am IST)
 *            configured in vercel.json: "30 2 * * *"
 *
 * Auth:      Bearer CRON_SECRET header
 *
 * Manual trigger (local):
 *   curl -X GET http://localhost:3000/api/cron/lifecycle \
 *     -H "Authorization: Bearer $CRON_SECRET"
 *
 * Three time-based status transitions, each capped at 1000 events per run:
 *
 *   1. PUBLISHED → PAST            (startDate < now, both manual & scraped)
 *   2. DRAFT     → ARCHIVED        (startDate < now, source='scraped' ONLY)
 *                                  Manual DRAFT is left alone — admin owns it.
 *   3. PAST      → ARCHIVED        (startDate < now - 90 days, both)
 *
 * Soft only — never deletes. Status is the only mutated field (plus
 * lifecycleTransitionedAt). The 1000-cap means a backlog drains over
 * multiple daily runs rather than blowing the function budget.
 *
 * Append `?dryRun=true` to count what *would* transition without writing.
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient, EventStatus, LifecycleRunStatus } from '@/generated/client';
import { log } from '@/lib/scrapers/base';
import { notifyLifecycleRun } from '@/lib/scrapers/notify';

export const runtime = 'nodejs';
export const maxDuration = 300;

/** Per-transition safety cap — prevents one run from rewriting the whole table. */
const TRANSITION_CAP = 1000;

/** Days an event must sit in PAST before being archived. */
const ARCHIVE_PAST_AFTER_DAYS = 90;

interface TransitionOutcome {
    candidateCount: number;  // total matching rows (may exceed cap)
    transitioned:   string[]; // ids actually transitioned (cap-limited)
    capHit:         boolean;
}

export async function GET(req: NextRequest) {
    // 1. Auth
    const cronSecret = process.env.CRON_SECRET;
    if (!cronSecret) {
        return NextResponse.json({ error: 'CRON_SECRET not configured' }, { status: 500 });
    }
    if (req.headers.get('authorization') !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const dryRun    = req.nextUrl.searchParams.get('dryRun') === 'true';
    const startedAt = new Date();
    const now       = new Date();
    const archiveCutoff = new Date(now.getTime() - ARCHIVE_PAST_AFTER_DAYS * 86_400_000);

    log.info('Cron: lifecycle triggered', {
        dryRun,
        now:            now.toISOString(),
        archiveCutoff:  archiveCutoff.toISOString(),
    });

    const db = new PrismaClient();

    // 2. Open LifecycleRun row
    const run = await db.lifecycleRun.create({
        data: { dryRun, status: LifecycleRunStatus.RUNNING },
    });

    let publishedToPast: TransitionOutcome = { candidateCount: 0, transitioned: [], capHit: false };
    let draftToArchived: TransitionOutcome = { candidateCount: 0, transitioned: [], capHit: false };
    let pastToArchived:  TransitionOutcome = { candidateCount: 0, transitioned: [], capHit: false };
    let errorMessage: string | null = null;
    let finalStatus: LifecycleRunStatus = LifecycleRunStatus.SUCCESS;

    try {
        // ── Transition 1: PUBLISHED → PAST ──────────────────────────────────
        publishedToPast = await applyTransition(db, {
            label:     'PUBLISHED→PAST',
            where:     {
                status:    EventStatus.PUBLISHED,
                startDate: { lt: now },
                deletedAt: null,
            },
            newStatus: EventStatus.PAST,
            dryRun,
        });

        // ── Transition 2: DRAFT → ARCHIVED  (scraped only) ─────────────────
        draftToArchived = await applyTransition(db, {
            label:     'DRAFT→ARCHIVED (scraped)',
            where:     {
                status:    EventStatus.DRAFT,
                source:    'scraped',
                startDate: { lt: now },
                deletedAt: null,
            },
            newStatus: EventStatus.ARCHIVED,
            dryRun,
        });

        // ── Transition 3: PAST → ARCHIVED  (90+ days old) ──────────────────
        pastToArchived = await applyTransition(db, {
            label:     'PAST→ARCHIVED (90d)',
            where:     {
                status:    EventStatus.PAST,
                startDate: { lt: archiveCutoff },
                deletedAt: null,
            },
            newStatus: EventStatus.ARCHIVED,
            dryRun,
        });

    } catch (err) {
        finalStatus  = LifecycleRunStatus.FAILED;
        errorMessage = err instanceof Error ? err.message : String(err);
        log.error('Cron: lifecycle threw', { err: errorMessage });
    }

    const capHit = publishedToPast.capHit || draftToArchived.capHit || pastToArchived.capHit;

    // 3. Close LifecycleRun row
    await db.lifecycleRun.update({
        where: { id: run.id },
        data:  {
            finishedAt:           new Date(),
            status:               finalStatus,
            publishedToPastCount: publishedToPast.transitioned.length,
            draftToArchivedCount: draftToArchived.transitioned.length,
            pastToArchivedCount:  pastToArchived.transitioned.length,
            capHit,
            errorMessage,
            log: {
                publishedToPast: publishedToPast.transitioned,
                draftToArchived: draftToArchived.transitioned,
                pastToArchived:  pastToArchived.transitioned,
                candidateCounts: {
                    publishedToPast: publishedToPast.candidateCount,
                    draftToArchived: draftToArchived.candidateCount,
                    pastToArchived:  pastToArchived.candidateCount,
                },
            },
        },
    });

    const durationMs = Date.now() - startedAt.getTime();

    // 4. Slack notify (best-effort, never throws)
    await notifyLifecycleRun({
        runId:                run.id,
        status:               finalStatus === LifecycleRunStatus.SUCCESS ? 'SUCCESS' : 'FAILED',
        dryRun,
        publishedToPastCount: publishedToPast.transitioned.length,
        draftToArchivedCount: draftToArchived.transitioned.length,
        pastToArchivedCount:  pastToArchived.transitioned.length,
        capHit,
        errorMessage,
        durationMs,
    });

    await db.$disconnect();

    log.info('Cron: lifecycle complete', {
        runId:                run.id,
        status:               finalStatus,
        publishedToPastCount: publishedToPast.transitioned.length,
        draftToArchivedCount: draftToArchived.transitioned.length,
        pastToArchivedCount:  pastToArchived.transitioned.length,
        capHit,
        durationMs,
    });

    return NextResponse.json({
        success:    finalStatus === LifecycleRunStatus.SUCCESS,
        runId:      run.id,
        dryRun,
        status:     finalStatus,
        transitions: {
            publishedToPast: {
                candidateCount: publishedToPast.candidateCount,
                transitioned:   publishedToPast.transitioned.length,
                capHit:         publishedToPast.capHit,
            },
            draftToArchived: {
                candidateCount: draftToArchived.candidateCount,
                transitioned:   draftToArchived.transitioned.length,
                capHit:         draftToArchived.capHit,
            },
            pastToArchived: {
                candidateCount: pastToArchived.candidateCount,
                transitioned:   pastToArchived.transitioned.length,
                capHit:         pastToArchived.capHit,
            },
        },
        capHit,
        errorMessage,
        durationMs,
        finishedAt: new Date().toISOString(),
    });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

interface ApplyArgs {
    label:     string;
    where:     {
        status:    EventStatus;
        source?:   'scraped' | 'manual' | 'submitted';
        startDate: { lt: Date };
        deletedAt: null;
    };
    newStatus: EventStatus;
    dryRun:    boolean;
}

/**
 * Find candidates matching `where`, count them, transition up to TRANSITION_CAP
 * by id (oldest startDate first, so the longest-stale rows drain first).
 */
async function applyTransition(
    db: PrismaClient,
    { label, where, newStatus, dryRun }: ApplyArgs,
): Promise<TransitionOutcome> {
    const candidateCount = await db.event.count({ where });

    if (candidateCount === 0) {
        log.info(`lifecycle ${label}: no candidates`);
        return { candidateCount: 0, transitioned: [], capHit: false };
    }

    const capHit = candidateCount > TRANSITION_CAP;

    const rows = await db.event.findMany({
        where,
        select:  { id: true },
        orderBy: { startDate: 'asc' },
        take:    TRANSITION_CAP,
    });
    const ids = rows.map(r => r.id);

    log.info(`lifecycle ${label}: ${candidateCount} candidate(s), transitioning ${ids.length}${capHit ? ' (cap hit)' : ''}${dryRun ? ' [DRY]' : ''}`);

    if (!dryRun && ids.length > 0) {
        await db.event.updateMany({
            where: { id: { in: ids } },
            data:  {
                status:                  newStatus,
                lifecycleTransitionedAt: new Date(),
            },
        });
    }

    return { candidateCount, transitioned: ids, capHit };
}
