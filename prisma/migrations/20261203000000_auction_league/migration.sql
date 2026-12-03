-- CreateEnum
CREATE TYPE "public"."LeagueStage" AS ENUM ('LEAGUE', 'SEMI_FINAL', 'FINAL');

-- CreateEnum
CREATE TYPE "public"."LeagueMatchStatus" AS ENUM ('SCHEDULED', 'LIVE', 'INNINGS_BREAK', 'COMPLETED', 'ABANDONED');

-- CreateEnum
CREATE TYPE "public"."LeagueVideoKind" AS ENUM ('INTERVIEW', 'LIVE', 'HIGHLIGHT', 'OWNER_REVEAL');

-- AlterTable
ALTER TABLE "public"."Registration" ADD COLUMN     "auctionPoints" INTEGER,
ADD COLUMN     "isCaptain" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "leagueTeamId" TEXT;

-- CreateTable
CREATE TABLE "public"."LeagueConfig" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tagline" TEXT,
    "teamCount" INTEGER NOT NULL DEFAULT 4,
    "pointsPerTeam" INTEGER NOT NULL DEFAULT 1000,
    "auctionAt" TIMESTAMP(3),
    "squadsPublished" BOOLEAN NOT NULL DEFAULT false,
    "liveStreamUrl" TEXT,
    "scorerEmails" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LeagueConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."LeagueTeam" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortName" TEXT,
    "color" TEXT NOT NULL DEFAULT '#1e3a8a',
    "logoUrl" TEXT,
    "ownerName" TEXT,
    "ownerPhotoUrl" TEXT,
    "ownerBio" TEXT,
    "revealed" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LeagueTeam_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."LeagueMatch" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "matchNumber" INTEGER NOT NULL,
    "stage" "public"."LeagueStage" NOT NULL DEFAULT 'LEAGUE',
    "teamAId" TEXT,
    "teamBId" TEXT,
    "scheduledAt" TIMESTAMP(3),
    "overs" INTEGER NOT NULL DEFAULT 6,
    "status" "public"."LeagueMatchStatus" NOT NULL DEFAULT 'SCHEDULED',
    "battingFirst" TEXT,
    "aRuns" INTEGER NOT NULL DEFAULT 0,
    "aWickets" INTEGER NOT NULL DEFAULT 0,
    "aBalls" INTEGER NOT NULL DEFAULT 0,
    "bRuns" INTEGER NOT NULL DEFAULT 0,
    "bWickets" INTEGER NOT NULL DEFAULT 0,
    "bBalls" INTEGER NOT NULL DEFAULT 0,
    "ballLog" JSONB NOT NULL DEFAULT '[]',
    "winnerTeamId" TEXT,
    "resultText" TEXT,
    "youtubeUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LeagueMatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."LeagueVideo" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "kind" "public"."LeagueVideoKind" NOT NULL DEFAULT 'INTERVIEW',
    "title" TEXT NOT NULL,
    "youtubeId" TEXT NOT NULL,
    "registrationId" TEXT,
    "teamId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeagueVideo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LeagueConfig_eventId_key" ON "public"."LeagueConfig"("eventId");

-- CreateIndex
CREATE INDEX "LeagueTeam_eventId_idx" ON "public"."LeagueTeam"("eventId");

-- CreateIndex
CREATE INDEX "LeagueMatch_eventId_status_idx" ON "public"."LeagueMatch"("eventId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "LeagueMatch_eventId_matchNumber_key" ON "public"."LeagueMatch"("eventId", "matchNumber");

-- CreateIndex
CREATE INDEX "LeagueVideo_eventId_kind_idx" ON "public"."LeagueVideo"("eventId", "kind");

-- CreateIndex
CREATE INDEX "Registration_leagueTeamId_idx" ON "public"."Registration"("leagueTeamId");

-- AddForeignKey
ALTER TABLE "public"."Registration" ADD CONSTRAINT "Registration_leagueTeamId_fkey" FOREIGN KEY ("leagueTeamId") REFERENCES "public"."LeagueTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."LeagueConfig" ADD CONSTRAINT "LeagueConfig_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "public"."Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."LeagueTeam" ADD CONSTRAINT "LeagueTeam_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "public"."Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."LeagueMatch" ADD CONSTRAINT "LeagueMatch_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "public"."Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."LeagueMatch" ADD CONSTRAINT "LeagueMatch_teamAId_fkey" FOREIGN KEY ("teamAId") REFERENCES "public"."LeagueTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."LeagueMatch" ADD CONSTRAINT "LeagueMatch_teamBId_fkey" FOREIGN KEY ("teamBId") REFERENCES "public"."LeagueTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."LeagueVideo" ADD CONSTRAINT "LeagueVideo_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "public"."Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."LeagueVideo" ADD CONSTRAINT "LeagueVideo_registrationId_fkey" FOREIGN KEY ("registrationId") REFERENCES "public"."Registration"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."LeagueVideo" ADD CONSTRAINT "LeagueVideo_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "public"."LeagueTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

