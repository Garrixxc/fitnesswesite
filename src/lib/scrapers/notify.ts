/**
 * Slack alerting for scrape runs.
 *
 * Sends a notification to Slack when a scrape run finishes with concerning
 * results: aborted (sanity check), failed (unhandled error), or high archive
 * count (possible upstream slug change).
 *
 * Reads SLACK_WEBHOOK_URL from env. If unset, logs to console and returns
 * gracefully — never throws.
 *
 * Uses plain fetch POST — no Slack SDK dependency.
 */

import { log } from './base';
import type { ReconcileResult } from './reconcile';

// ─── Thresholds ───────────────────────────────────────────────────────────────

/** Minimum archived count to trigger a Slack alert. */
const ARCHIVE_ALERT_THRESHOLD = 3;

// ─── Public API ───────────────────────────────────────────────────────────────

export interface ScrapeRunNotification {
    source: string;
    result: ReconcileResult;
}

/**
 * Posts a Slack message if the run warrants attention.
 *
 * Triggers when:
 *   - status === "ABORTED" (sanity check failed)
 *   - status === "FAILED"  (unhandled error)
 *   - archivedCount >= ARCHIVE_ALERT_THRESHOLD
 *
 * No-ops (silently returns) when:
 *   - SLACK_WEBHOOK_URL is not configured
 *   - The run doesn't meet any alert threshold
 */
export async function notifyScrapeRun({ source, result }: ScrapeRunNotification): Promise<void> {
    const shouldAlert =
        result.status === 'ABORTED' ||
        result.status === 'FAILED' ||
        result.archivedCount >= ARCHIVE_ALERT_THRESHOLD;

    if (!shouldAlert) return;

    const webhookUrl = process.env.SLACK_WEBHOOK_URL;
    if (!webhookUrl) {
        log.warn('notifyScrapeRun: SLACK_WEBHOOK_URL not configured, logging alert to console', {
            source,
            status: result.status,
            runId:  result.runId,
        });
        logAlertToConsole(source, result);
        return;
    }

    const emoji = result.status === 'ABORTED' ? '⚠️'
               : result.status === 'FAILED'  ? '🔴'
               : '📦'; // high archive

    const statusLabel = result.status === 'ABORTED' ? 'ABORTED (sanity check)'
                      : result.status === 'FAILED'  ? 'FAILED (error)'
                      : `SUCCESS (${result.archivedCount} archived)`;

    const message = {
        text: [
            `${emoji} *Scrape Run Alert — ${source}*`,
            `Status: \`${statusLabel}\``,
            `Run ID: \`${result.runId}\``,
            '',
            '*Counts:*',
            `• Scraped: ${result.scrapedCount}`,
            `• Inserted: ${result.insertedCount}`,
            `• Updated: ${result.updatedCount}`,
            `• Unchanged: ${result.unchangedCount}`,
            `• Archived: ${result.archivedCount}`,
            `• Missed: ${result.missedCount}`,
            ...(result.abortReason ? [`\n*Reason:* ${result.abortReason}`] : []),
            '',
            // TODO: Milestone 3 — replace with actual admin dashboard link
            `_Dashboard: /admin/scrape-runs/${result.runId}_`,
        ].join('\n'),
    };

    try {
        const res = await fetch(webhookUrl, {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify(message),
            signal:  AbortSignal.timeout(10_000),
        });
        if (!res.ok) {
            log.warn('notifyScrapeRun: Slack webhook returned non-OK', {
                status: res.status,
                source,
            });
        } else {
            log.info('notifyScrapeRun: Slack alert sent', { source, status: result.status });
        }
    } catch (err) {
        // Never throw from alerting — it's best-effort
        log.warn('notifyScrapeRun: failed to send Slack alert', {
            source,
            err: String(err),
        });
    }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function logAlertToConsole(source: string, result: ReconcileResult): void {
    log.warn(`[ALERT] Scrape run for ${source}: status=${result.status} ` +
        `scraped=${result.scrapedCount} inserted=${result.insertedCount} ` +
        `updated=${result.updatedCount} archived=${result.archivedCount} ` +
        `missed=${result.missedCount} runId=${result.runId}` +
        (result.abortReason ? ` reason=${result.abortReason}` : ''));
}

// ─── Lifecycle cron alerting ──────────────────────────────────────────────────

/** Minimum total transitions to trigger an info-level Slack notification. */
const LIFECYCLE_HIGH_VOLUME_THRESHOLD = 50;

export interface LifecycleRunSummary {
    runId:                string;
    status:               'SUCCESS' | 'FAILED';
    dryRun:               boolean;
    publishedToPastCount: number;
    draftToArchivedCount: number;
    pastToArchivedCount:  number;
    capHit:               boolean;
    errorMessage?:        string | null;
    durationMs:           number;
}

/**
 * Posts a Slack message after the lifecycle cron finishes.
 *
 * Triggers when:
 *   - status === "FAILED"
 *   - capHit === true (any transition hit the 1000 cap — likely backlog)
 *   - total transitions >= LIFECYCLE_HIGH_VOLUME_THRESHOLD (info)
 *
 * No-ops when SLACK_WEBHOOK_URL is not configured (logs to console).
 * Never throws.
 */
export async function notifyLifecycleRun(run: LifecycleRunSummary): Promise<void> {
    const total = run.publishedToPastCount + run.draftToArchivedCount + run.pastToArchivedCount;
    const shouldAlert =
        run.status === 'FAILED' ||
        run.capHit ||
        total >= LIFECYCLE_HIGH_VOLUME_THRESHOLD;

    if (!shouldAlert) return;

    const webhookUrl = process.env.SLACK_WEBHOOK_URL;
    if (!webhookUrl) {
        log.warn('notifyLifecycleRun: SLACK_WEBHOOK_URL not configured, logging alert to console', {
            runId:  run.runId,
            status: run.status,
            capHit: run.capHit,
        });
        log.warn(`[ALERT] Lifecycle run: status=${run.status} ` +
            `pub→past=${run.publishedToPastCount} draft→arch=${run.draftToArchivedCount} ` +
            `past→arch=${run.pastToArchivedCount} capHit=${run.capHit} ` +
            `dryRun=${run.dryRun} runId=${run.runId}` +
            (run.errorMessage ? ` err=${run.errorMessage}` : ''));
        return;
    }

    const emoji = run.status === 'FAILED' ? '🔴'
                : run.capHit              ? '⚠️'
                : '🔄';

    const statusLabel = run.status === 'FAILED' ? 'FAILED (error)'
                      : run.capHit              ? 'CAP HIT (backlog)'
                      : `SUCCESS (${total} transitions)`;

    const message = {
        text: [
            `${emoji} *Lifecycle Cron Alert*${run.dryRun ? ' [DRY RUN]' : ''}`,
            `Status: \`${statusLabel}\``,
            `Run ID: \`${run.runId}\``,
            '',
            '*Transitions:*',
            `• PUBLISHED → PAST:     ${run.publishedToPastCount}`,
            `• DRAFT → ARCHIVED:     ${run.draftToArchivedCount}`,
            `• PAST → ARCHIVED:      ${run.pastToArchivedCount}`,
            `• Cap hit: ${run.capHit ? 'YES (likely backlog — re-run)' : 'no'}`,
            `• Duration: ${run.durationMs}ms`,
            ...(run.errorMessage ? [`\n*Error:* \`${run.errorMessage}\``] : []),
        ].join('\n'),
    };

    try {
        const res = await fetch(webhookUrl, {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify(message),
            signal:  AbortSignal.timeout(10_000),
        });
        if (!res.ok) {
            log.warn('notifyLifecycleRun: Slack webhook returned non-OK', { status: res.status });
        } else {
            log.info('notifyLifecycleRun: Slack alert sent', { runId: run.runId, status: run.status });
        }
    } catch (err) {
        log.warn('notifyLifecycleRun: failed to send Slack alert', { err: String(err) });
    }
}
