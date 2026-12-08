// src/lib/league.ts
// Pure helpers for auction leagues: live scoring, points table, YouTube links, input schemas.
// No DB access here so it can be unit tested and imported by client components.

import { z } from 'zod';

// ── Live scoring ────────────────────────────────────────────────────────────

export type Side = 'A' | 'B';

/**
 * One scorer action. `runs` are runs off the bat (or byes/leg-byes).
 * WD / NB add a 1-run penalty and are not legal deliveries.
 * ADJ is a manual correction (runs/wickets/balls deltas).
 */
export type BallEntry =
  | { t: Side; kind: 'BALL'; runs: number; extra?: 'WD' | 'NB' | 'B' | 'LB'; wicket?: boolean; at?: string }
  | { t: Side; kind: 'ADJ'; runs: number; wickets: number; balls: number; at?: string };

export type Score = { runs: number; wickets: number; balls: number };
export type MatchScore = { A: Score; B: Score };

export const BallEntrySchema = z.discriminatedUnion('kind', [
  z.object({
    t: z.enum(['A', 'B']),
    kind: z.literal('BALL'),
    runs: z.number().int().min(0).max(7),
    extra: z.enum(['WD', 'NB', 'B', 'LB']).optional(),
    wicket: z.boolean().optional(),
  }),
  z.object({
    t: z.enum(['A', 'B']),
    kind: z.literal('ADJ'),
    runs: z.number().int().min(-500).max(500),
    wickets: z.number().int().min(-20).max(20),
    balls: z.number().int().min(-300).max(300),
  }),
]);

const empty = (): Score => ({ runs: 0, wickets: 0, balls: 0 });

/** Rebuild both innings totals from the ball log (source of truth; makes undo trivial). */
export function scoreFromLog(log: BallEntry[]): MatchScore {
  const s: MatchScore = { A: empty(), B: empty() };
  for (const e of log) {
    const side = s[e.t];
    if (e.kind === 'ADJ') {
      side.runs += e.runs;
      side.wickets += e.wickets;
      side.balls += e.balls;
    } else {
      const penalty = e.extra === 'WD' || e.extra === 'NB' ? 1 : 0;
      side.runs += e.runs + penalty;
      if (e.wicket) side.wickets += 1;
      if (e.extra !== 'WD' && e.extra !== 'NB') side.balls += 1;
    }
  }
  for (const k of ['A', 'B'] as const) {
    s[k].runs = Math.max(0, s[k].runs);
    s[k].wickets = Math.max(0, s[k].wickets);
    s[k].balls = Math.max(0, s[k].balls);
  }
  return s;
}

/** 14 legal balls → "2.2" overs. */
export function formatOvers(balls: number): string {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

/** Short label for a ball in the "recent balls" strip. */
export function ballLabel(e: BallEntry): string {
  if (e.kind === 'ADJ') return 'ADJ';
  if (e.wicket) return e.runs ? `W+${e.runs}` : 'W';
  if (e.extra === 'WD') return e.runs ? `Wd+${e.runs}` : 'Wd';
  if (e.extra === 'NB') return e.runs ? `Nb+${e.runs}` : 'Nb';
  if (e.extra === 'B' || e.extra === 'LB') return `${e.runs}${e.extra.toLowerCase()}`;
  return String(e.runs);
}

/**
 * Decide the winner once both innings are done.
 * Team batting second wins if it scored more; margin text follows cricket convention loosely
 * (box cricket squad sizes vary, so a chase win is described by balls to spare).
 */
export function decideResult(
  score: MatchScore,
  battingFirst: Side,
  overs: number,
  names: { A: string; B: string },
): { winner: Side | null; text: string } {
  const first = battingFirst;
  const second: Side = first === 'A' ? 'B' : 'A';
  const f = score[first];
  const s = score[second];
  if (f.runs === s.runs) return { winner: null, text: 'Match tied' };
  if (f.runs > s.runs) {
    const margin = f.runs - s.runs;
    return { winner: first, text: `${names[first]} won by ${margin} run${margin === 1 ? '' : 's'}` };
  }
  const spare = Math.max(0, overs * 6 - s.balls);
  return {
    winner: second,
    text: spare > 0
      ? `${names[second]} won with ${spare} ball${spare === 1 ? '' : 's'} to spare`
      : `${names[second]} won on the last ball`,
  };
}

// ── Points table ────────────────────────────────────────────────────────────

export type TableMatch = {
  stage: string;
  status: string;
  teamAId: string | null;
  teamBId: string | null;
  winnerTeamId: string | null;
  aRuns: number; aBalls: number;
  bRuns: number; bBalls: number;
};

export type TableRow = {
  teamId: string;
  played: number; won: number; lost: number; tied: number; noResult: number;
  points: number;
  nrr: number;
};

/** League-stage standings: 2 pts per win, 1 per tie/no-result. Sorted by points, then NRR. */
export function pointsTable(teamIds: string[], matches: TableMatch[]): TableRow[] {
  const rows = new Map<string, TableRow & { rf: number; bf: number; ra: number; bb: number }>();
  for (const id of teamIds) {
    rows.set(id, { teamId: id, played: 0, won: 0, lost: 0, tied: 0, noResult: 0, points: 0, nrr: 0, rf: 0, bf: 0, ra: 0, bb: 0 });
  }
  for (const m of matches) {
    if (m.stage !== 'LEAGUE' || !m.teamAId || !m.teamBId) continue;
    const a = rows.get(m.teamAId);
    const b = rows.get(m.teamBId);
    if (!a || !b) continue;
    if (m.status === 'ABANDONED') {
      a.played++; b.played++; a.noResult++; b.noResult++; a.points++; b.points++;
      continue;
    }
    if (m.status !== 'COMPLETED') continue;
    a.played++; b.played++;
    a.rf += m.aRuns; a.bf += m.aBalls; a.ra += m.bRuns; a.bb += m.bBalls;
    b.rf += m.bRuns; b.bf += m.bBalls; b.ra += m.aRuns; b.bb += m.aBalls;
    if (!m.winnerTeamId) { a.tied++; b.tied++; a.points++; b.points++; }
    else if (m.winnerTeamId === m.teamAId) { a.won++; b.lost++; a.points += 2; }
    else { b.won++; a.lost++; b.points += 2; }
  }
  return [...rows.values()]
    .map(({ rf, bf, ra, bb, ...r }) => ({
      ...r,
      nrr: Math.round(((bf ? (rf * 6) / bf : 0) - (bb ? (ra * 6) / bb : 0)) * 1000) / 1000,
    }))
    .sort((x, y) => y.points - x.points || y.nrr - x.nrr || y.won - x.won);
}

// ── YouTube ─────────────────────────────────────────────────────────────────

/** Accepts watch / youtu.be / live / shorts / embed URLs or a bare 11-char id. */
export function parseYouTubeId(input: string): string | null {
  const s = input.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return /^[\w-]{11}$/.test(u.pathname.slice(1)) ? u.pathname.slice(1) : null;
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const v = u.searchParams.get('v');
      if (v && /^[\w-]{11}$/.test(v)) return v;
      const m = u.pathname.match(/^\/(?:live|shorts|embed)\/([\w-]{11})/);
      return m ? m[1] : null;
    }
  } catch {
    /* not a URL */
  }
  return null;
}

export const youtubeEmbedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const youtubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

// ── Admin input schemas ─────────────────────────────────────────────────────

const optionalUrl = z.union([z.string().trim().url(), z.literal('')]).optional()
  .transform((v) => (v ? v : null));
const optionalText = (max: number) => z.string().trim().max(max).optional()
  .transform((v) => (v ? v : null));

export const LeagueConfigSchema = z.object({
  name: z.string().trim().min(3).max(80),
  tagline: optionalText(160),
  season: z.union([z.literal(''), z.null(), z.coerce.number().int().min(1).max(99)]).optional()
    .transform((v) => (v === '' || v == null ? null : v)),
  teamCount: z.coerce.number().int().min(2).max(16),
  pointsPerTeam: z.coerce.number().int().min(10).max(100_000_000),
  auctionAt: z.union([z.string().datetime({ offset: true }), z.literal(''), z.null()]).optional()
    .transform((v) => (v ? new Date(v) : null)),
  squadsPublished: z.boolean(),
  liveStreamUrl: optionalUrl,
  scorerEmails: z.array(z.string().trim().toLowerCase().email()).max(20).default([]),
});

export const LeagueTeamSchema = z.object({
  name: z.string().trim().min(2).max(40),
  shortName: optionalText(5),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex colour like #1e3a8a'),
  logoUrl: optionalUrl,
  ownerName: optionalText(60),
  ownerPhotoUrl: optionalUrl,
  ownerBio: optionalText(300),
  revealed: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(100).default(0),
});

export const AuctionSaleSchema = z.object({
  registrationId: z.string().min(1),
  teamId: z.string().min(1).nullable(),        // null → back to the unsold pool
  points: z.coerce.number().int().min(0).max(100_000_000).nullable(),
  isCaptain: z.boolean().default(false),
});

export const LeagueMatchSchema = z.object({
  matchNumber: z.coerce.number().int().min(1).max(500),
  stage: z.enum(['LEAGUE', 'SEMI_FINAL', 'FINAL']),
  teamAId: z.string().min(1).nullable(),
  teamBId: z.string().min(1).nullable(),
  scheduledAt: z.union([z.string().datetime({ offset: true }), z.literal(''), z.null()]).optional()
    .transform((v) => (v ? new Date(v) : null)),
  overs: z.coerce.number().int().min(1).max(50),
  youtubeUrl: optionalUrl,
}).refine((m) => !m.teamAId || m.teamAId !== m.teamBId, { message: 'Pick two different teams' });

export const LeagueVideoSchema = z.object({
  kind: z.enum(['INTERVIEW', 'LIVE', 'HIGHLIGHT', 'OWNER_REVEAL']),
  title: z.string().trim().min(2).max(120),
  url: z.string().trim().min(5),
  registrationId: z.string().min(1).nullable().optional(),
  teamId: z.string().min(1).nullable().optional(),
});

export const STAGE_LABEL: Record<string, string> = {
  LEAGUE: 'League',
  SEMI_FINAL: 'Semi-final',
  FINAL: 'Final',
};

export const VIDEO_KIND_LABEL: Record<string, string> = {
  INTERVIEW: 'Player interview',
  LIVE: 'Live match',
  HIGHLIGHT: 'Highlights',
  OWNER_REVEAL: 'Owner reveal',
};

/** Auction points in Indian units: 5000000 → "50 Lakh", 250000 → "2.5 Lakh", 12000000 → "1.2 Cr". */
export function formatPoints(n: number, short = false): string {
  const trim = (v: number) => (Math.round(v * 100) / 100).toString();
  if (n >= 10_000_000) return `${trim(n / 10_000_000)}${short ? 'Cr' : ' Cr'}`;
  if (n >= 100_000) return `${trim(n / 100_000)}${short ? 'L' : ' Lakh'}`;
  return n.toLocaleString('en-IN');
}
