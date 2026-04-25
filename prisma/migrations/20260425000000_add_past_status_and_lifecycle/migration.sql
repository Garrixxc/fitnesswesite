-- Add PAST to EventStatus enum (idempotent)
ALTER TYPE "EventStatus" ADD VALUE IF NOT EXISTS 'PAST';

-- Add LifecycleRunStatus enum
DO $$ BEGIN
  CREATE TYPE "LifecycleRunStatus" AS ENUM ('RUNNING', 'SUCCESS', 'FAILED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Add lifecycleTransitionedAt column to Event
ALTER TABLE "Event" ADD COLUMN IF NOT EXISTS "lifecycleTransitionedAt" TIMESTAMP(3);

-- Index supporting lifecycle scan queries
CREATE INDEX IF NOT EXISTS "Event_status_startDate_idx" ON "Event"("status", "startDate");

-- LifecycleRun table
CREATE TABLE IF NOT EXISTS "LifecycleRun" (
    "id" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "status" "LifecycleRunStatus" NOT NULL DEFAULT 'RUNNING',
    "dryRun" BOOLEAN NOT NULL DEFAULT false,
    "publishedToPastCount" INTEGER NOT NULL DEFAULT 0,
    "draftToArchivedCount" INTEGER NOT NULL DEFAULT 0,
    "pastToArchivedCount" INTEGER NOT NULL DEFAULT 0,
    "capHit" BOOLEAN NOT NULL DEFAULT false,
    "errorMessage" TEXT,
    "log" JSONB,

    CONSTRAINT "LifecycleRun_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "LifecycleRun_startedAt_idx" ON "LifecycleRun"("startedAt");
CREATE INDEX IF NOT EXISTS "LifecycleRun_status_idx"    ON "LifecycleRun"("status");
