# Event Ingestion Pipeline

This document describes the reconciliation-based content ingestion pipeline
that keeps the AthleteCult event catalogue in sync with upstream sources.

**Status (Milestone 1):** wired end-to-end for IndiaRunning only. The other
five scrapers (Procam, Runizen, BookMyMarathon, BSFIndia, TriathlonBharath)
still use the legacy naive upsert path until they're individually migrated.

## Goals

1. **Idempotent.** Re-running the cron must not create duplicates or churn data.
2. **Self-healing.** Events that disappear upstream are soft-archived after a
   grace period — never instantly deleted, never permanently gone.
3. **Safe for human edits.** Anything an admin set manually (`source = 'manual'`)
   is never touched by the scraper, even if the URL collides.
4. **Defensive against upstream outages.** A scraper that suddenly returns 0
   events must not wipe the catalogue. We compare against the last successful
   run as a sanity floor.
5. **Auditable.** Every cron run leaves a row in `ScrapeRun` with counters and
   raw payloads in `ScrapedEventStaging` for forensics / replay.

## Data model

### `Event` additions
- `sourceId` (unique, nullable) — globally unique key in the form
  `"<source>:<localId>"`, e.g. `indiarunning:mumbaifastmarathon-74404`.
  Namespaced so two sources can never collide.
- `contentHash` — SHA256 of the canonical scrape payload (excludes
  `coverImage` and other rotating fields). Skips no-op DB writes.
- `lastSeenAt` — timestamp of the last cron run that observed this event.
- `missedRunCount` — consecutive runs this `sourceId` was absent. Reset to 0
  when seen again.

### `ScrapeRun`
One row per source per cron invocation. Status transitions:
`RUNNING → SUCCESS | ABORTED | FAILED`. Counters cover scraped, inserted,
updated, unchanged, archived, missed.

### `ScrapedEventStaging`
Raw scraped payloads keyed `(runId, sourceId)`. Cascade-deletes with the run.
Useful for debugging, replay, and answering "what did this scraper see on
2026-04-19?". Plan to prune runs older than 30 days in a follow-up cron.

## Reconcile algorithm

For each source per cron run:

1. **Open run row** (`status = RUNNING`).
2. **Stage payloads.** Every scraped event with a derivable `sourceLocalId`
   gets a row in `ScrapedEventStaging` plus a computed `contentHash`. Within-batch
   duplicates are collapsed (last wins).
3. **Sanity check.** If the last `SUCCESS` run produced ≥ 5 events and this
   run produced fewer than 50% of that, **abort** with `status = ABORTED`.
   Staging rows are kept for forensics; no `Event` writes happen.
4. **Apply.** For each staged row, look up `Event` by `sourceId`:
   - **Exists, source=manual** → skip (admin owns this row).
   - **Exists, hash matches, not archived** → no-op update of `lastSeenAt`
     and reset `missedRunCount`.
   - **Exists, hash differs** → update fields. If it was previously archived,
     flip back to `DRAFT` (admin must re-publish — never auto-resurface).
   - **Missing** → insert as `DRAFT` with full payload, mirror cover image to
     S3 via `mirrorImageToS3`.
5. **Stale handling.** Every existing `Event` with `source = 'scraped'` and
   `sourceId LIKE '<source>:%'` that wasn't seen this run gets
   `missedRunCount += 1`. When the counter reaches 3, the event is archived
   (`status = ARCHIVED`).
6. **Close run row** with final counters.

## Tunable policy (`RECONCILE_POLICY` in `src/lib/scrapers/reconcile.ts`)

| Field | Default | Meaning |
|---|---|---|
| `minRatioVsLastRun` | `0.5` | Abort threshold: scraped count vs last SUCCESS baseline |
| `sanityCheckMinBaseline` | `5` | Skip sanity check if last baseline had fewer than this many events |
| `archiveAfterMissedRuns` | `3` | Number of consecutive misses before soft-archive |

With the cron running weekly, archive threshold of 3 means a stale event
takes ~21 days to disappear from the public site — long enough to absorb
upstream flakiness, short enough that admins don't see ghost events.

## Adding a new scraper to the pipeline

1. Each `ScrapedEvent` must carry `sourceLocalId` (a stable per-source key,
   typically the source's own slug or numeric ID).
2. In the cron route, replace the legacy `upsertEvent(...)` loop with:
   ```ts
   const events = await scrapeFoo();
   const result = await reconcile(db, 'foo', events, {
       dryRun,
       deriveSourceId: (ev) => ev.sourceLocalId ?? null,
   });
   ```
3. Backfill `sourceId` for any pre-existing scraped rows from that source —
   see `scripts/backfill-source-ids.ts` for the IndiaRunning template.

## Operational endpoints

- **Production cron:** `GET /api/cron/scrape-events` weekly Sunday 2am IST,
  protected by `Authorization: Bearer ${CRON_SECRET}`.
- **Dry run:** append `?dryRun=true`. All scrapers fetch and stage, but no
  `Event` mutations occur. Counters reflect what *would* have happened.
- **Manual local run:**
  ```bash
  curl http://localhost:3000/api/cron/scrape-events \
    -H "Authorization: Bearer $CRON_SECRET"
  ```

## Inspection queries (Prisma Studio or psql)

Last 10 runs per source:
```sql
SELECT source, status, "scrapedCount", "insertedCount", "updatedCount",
       "archivedCount", "missedCount", "abortReason", "startedAt"
FROM "ScrapeRun"
ORDER BY "startedAt" DESC LIMIT 10;
```

Events at risk of being archived next run (≥ 2 misses):
```sql
SELECT title, "sourceId", "missedRunCount", "lastSeenAt"
FROM "Event"
WHERE source = 'scraped' AND "missedRunCount" >= 2 AND status != 'ARCHIVED';
```

## Failure modes & responses

| Symptom | Likely cause | Action |
|---|---|---|
| `ScrapeRun.status = ABORTED` with abortReason | Source returned suspiciously few events | Investigate source manually; rerun once cause is fixed |
| `ScrapeRun.status = FAILED` | Unhandled exception in reconcile or scraper | Check logs; staging rows remain for replay |
| Spike in `archivedCount` | Source changed slug format en masse | Don't re-publish blindly — investigate; archived rows can be unarchived by hand |
| `Event` with `sourceId` NULL after backfill | URL didn't match the IR slug regex | Inspect manually; consider extending the regex |

## Backfill

Run once after deploying schema changes:
```bash
npx tsx scripts/backfill-source-ids.ts --dry   # preview
npx tsx scripts/backfill-source-ids.ts         # apply
```
Idempotent — only touches rows where `sourceId IS NULL`.
