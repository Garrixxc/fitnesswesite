# Event Ingestion Pipeline

This document describes the reconciliation-based content ingestion pipeline
that keeps the AthleteCult event catalogue in sync with upstream sources.

**Status (Milestone 3):** all 6 scrapers wired through the reconcile pipeline.
Admin dashboard for scrape run monitoring and pending change approval is live.
Legacy `upsertEvent` path removed. Per-scraper config, Slack alerting, and backfill scripts in place.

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

Run after deploying schema changes or migrating a new scraper:
```bash
npx tsx scripts/backfill-source-ids.ts --scraper=all --dry   # preview all
npx tsx scripts/backfill-source-ids.ts --scraper=all         # apply all
npx tsx scripts/backfill-source-ids.ts --scraper=procam      # single source
```
Idempotent — only touches rows where `sourceId IS NULL`.

---

## Per-scraper config (`src/lib/scrapers/config.ts`)

Each scraper has tunable parameters that control reconcile behavior:

| Scraper | `graceRuns` | `sanityMinRatio` | `sourcePriority` | `enabled` |
|---|---|---|---|---|
| IndiaRunning | 2 | 0.5 | 20 | true |
| Procam | 2 | 0.4 | 10 (wins) | true |
| BSFIndia | 3 | 0.4 | 15 | true |
| Runizen | 3 | 0.5 | 25 | true |
| TriathlonBharath | 3 | 0.4 | 25 | true |
| BookMyMarathon | 3 | 0.5 | 30 | true |

**Field explanations:**
- `graceRuns` — consecutive missed runs before an event is archived. Lower = faster cleanup. Procam/IndiaRunning use 2 (fewer events, less flaky). Others use 3.
- `sanityMinRatio` — abort threshold. If this run scraped fewer than `ratio × lastSuccessBaseline` events, the run is aborted. Lower = more tolerant of partial results.
- `sourcePriority` — lower = higher priority. Used for future cross-source dedup (Milestone 4). Procam (organizer-direct) wins.
- `enabled` — set to `false` to skip a scraper without deploying.

### How to disable a scraper

Edit `src/lib/scrapers/config.ts` and set `enabled: false` for the target scraper.
The cron route checks this flag before invoking the scraper and logs a skip message.
No deploy needed if the config file is updated in a database-backed feature-flag system (Milestone 3+); for now, a code change + deploy is required.

## Per-scraper sourceLocalId schemes

Each scraper emits a stable `sourceLocalId` on every `ScrapedEvent`. The reconciler
namespaces it: `sourceId = "${scraperKey}:${sourceLocalId}"`.

| Scraper | sourceLocalId scheme | Example | Stability |
|---|---|---|---|
| IndiaRunning | Sitemap slug from `/events/<slug>` | `mumbaifastmarathon-74404` | High (sitemap-sourced) |
| Procam | Subdomain name from `*.procam.in` | `tatamumbaimarathon` | Very high (hardcoded list) |
| Runizen | Last path segment from card link href | `mumbai-marathon-2026` | Medium (URL-dependent) |
| BookMyMarathon | Last path segment from card link href | `xyz-half-marathon` | Medium (URL-dependent) |
| BSFIndia | Last path segment from card link href | `national-cycling-champ` | Medium (URL-dependent) |
| TriathlonBharath | Slug from card href or JSON-LD `url`/`offers.url` | `ironman-goa-2026` | Medium (URL-dependent) |

Events without a derivable slug are emitted without `sourceLocalId` and skipped
by reconcile (logged as a warning). No title-based fallbacks are used.

## Slack alerting (`src/lib/scrapers/notify.ts`)

A Slack notification is sent after each scraper's reconcile run if any of these
conditions are met:

| Condition | Meaning |
|---|---|
| `status === "ABORTED"` | Sanity check failed — source returned suspiciously few events |
| `status === "FAILED"` | Unhandled error during reconcile |
| `archivedCount >= 3` | High archive count — possible upstream slug change |

### Configuration

Set `SLACK_WEBHOOK_URL` in your environment (Vercel env vars or `.env.local`).
If unset, alerts are logged to console instead — the cron run never fails due
to missing Slack config.

### Message format

Each alert includes: scraper name, status, all counters (scraped/inserted/updated/
unchanged/archived/missed), run ID, abort reason (if applicable), and a placeholder
link for the admin dashboard (Milestone 3).

### How to silence alerts

- **Temporarily:** unset `SLACK_WEBHOOK_URL` — alerts go to console only.
- **Per-scraper:** disable the scraper (`enabled: false` in config.ts).
- **Adjust thresholds:** edit `ARCHIVE_ALERT_THRESHOLD` in `notify.ts` (default: 3).

---

## Admin Dashboard (Milestone 3)

Three admin pages for monitoring and managing the ingestion pipeline:

### `/admin/scrape-runs` — Run index
- Summary cards: total runs (24h), aborted (red), archived (yellow), pending changes
- Stale scraper warnings (no success in >36h)
- Table: started at, scraper, status badge, counts, duration, detail link
- Filters: scraper multi-select, status multi-select

### `/admin/scrape-runs/[id]` — Run detail
- Full metadata: timing, status, counts, abort reason
- Collapsible log sections: inserted, updated, archived
- Pending changes with approve/reject buttons and old→new diffs
- Raw JSON toggle for power users

### `/admin/scrape-runs/pending` — Pending changes ⭐
**Bookmark this page.** Aggregated view of all PENDING field changes across all runs.
Each row shows: event title, scraper, field, old→new, detected timestamp, approve/reject.

### PendingChange model
Gated fields (`startDate`, `externalRegistrationUrl`) create `PendingChange` rows
instead of auto-applying. Other fields (title, city, organizerName) still auto-apply.

| Status | Meaning |
|---|---|
| `PENDING` | Detected by scraper, awaiting admin review |
| `APPROVED` | Applied to Event by admin |
| `REJECTED` | Discarded by admin, Event unchanged |

### API routes
| Route | Method | Purpose |
|---|---|---|
| `/api/admin/scrape-runs` | GET | List runs with filters |
| `/api/admin/scrape-runs/[id]` | GET | Single run detail |
| `/api/admin/pending-changes` | GET | List pending changes |
| `/api/admin/pending-changes/[id]/approve` | POST | Apply change to Event |
| `/api/admin/pending-changes/[id]/reject` | POST | Discard change |

All routes protected by `requireAuth()` + `requireAdmin()` from `src/lib/rbac.ts`.
