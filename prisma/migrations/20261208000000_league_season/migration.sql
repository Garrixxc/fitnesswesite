-- Season number shown on the league hero ("Season 3"). Additive, nullable.
ALTER TABLE "LeagueConfig" ADD COLUMN IF NOT EXISTS "season" INTEGER;
