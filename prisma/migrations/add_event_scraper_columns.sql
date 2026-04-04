-- Migration: add scraper tracking columns to Event table
-- Applied: 2026-04-04
-- Run with: psql $DATABASE_URL -f prisma/migrations/add_event_scraper_columns.sql
--
-- These columns are also managed via `prisma db push` (schema.prisma is the
-- source of truth). This SQL file exists for audit purposes and for cases
-- where a direct database migration is preferred over prisma db push.

-- 1. Create the EventSource enum type
DO $$ BEGIN
    CREATE TYPE "EventSource" AS ENUM ('manual', 'scraped', 'submitted');
EXCEPTION
    WHEN duplicate_object THEN NULL;  -- already exists, skip
END $$;

-- 2. Add source column (default 'manual' so existing rows are unaffected)
ALTER TABLE "Event"
    ADD COLUMN IF NOT EXISTS "source" "EventSource" NOT NULL DEFAULT 'manual';

-- 3. Add scraped_from_url — the exact URL this event was parsed from
ALTER TABLE "Event"
    ADD COLUMN IF NOT EXISTS "scrapedFromUrl" TEXT;

-- 4. Add last_scraped_at — timestamp of the most recent scrape that touched this row
ALTER TABLE "Event"
    ADD COLUMN IF NOT EXISTS "lastScrapedAt" TIMESTAMPTZ;

-- 5. Index for efficient admin queries: "show me all scraped draft events"
CREATE INDEX IF NOT EXISTS "Event_source_status_idx"
    ON "Event" ("source", "status");

-- Verification query (run after migration):
-- SELECT column_name, data_type, column_default
-- FROM information_schema.columns
-- WHERE table_name = 'Event'
--   AND column_name IN ('source', 'scrapedFromUrl', 'lastScrapedAt');
