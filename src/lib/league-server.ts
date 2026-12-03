// src/lib/league-server.ts
// Server-only data access for the auction-league hub (/events/[slug]/league).

import { cache } from 'react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { ROLE_LABEL, BATTING_LABEL, BOWLING_LABEL } from '@/lib/cricket';

/** Load the event + league config for a slug. Drafts are only visible to admins. Cached per request. */
export const getLeagueBySlug = cache(async (slug: string) => {
  const [event, user] = await Promise.all([
    prisma.event.findFirst({
      where: { slug, deletedAt: null },
      select: {
        id: true, slug: true, title: true, status: true, sport: true, startDate: true,
        registrationDeadline: true, venue: true, location: true, city: true, coverImage: true,
        league: true,
      },
    }),
    getCurrentUser(),
  ]);
  if (!event || !event.league) return null;
  const isAdmin = user?.role === 'ADMIN';
  if (event.status !== 'PUBLISHED' && !isAdmin) return null;
  const email = user?.email?.toLowerCase();
  const canScore = isAdmin || (!!email && event.league.scorerEmails.includes(email));
  return { event, league: event.league, user, isAdmin, canScore };
});

export type LeagueContext = NonNullable<Awaited<ReturnType<typeof getLeagueBySlug>>>;

/** Public-safe player card data. Never includes phone, email, age or payment details. */
export type PlayerCard = {
  id: string;
  name: string;
  photoUrl: string | null;
  role: string | null;
  roleLabel: string | null;
  batting: string | null;
  bowling: string | null;
  jerseyName: string | null;
  jerseyNumber: number | null;
  society: string | null;
  teamId: string | null;
  points: number | null;
  isCaptain: boolean;
};

/** Confirmed (payment-verified) players. Team/points are hidden until squads are published. */
export async function getLeaguePlayers(eventId: string, revealSquads: boolean): Promise<PlayerCard[]> {
  const regs = await prisma.registration.findMany({
    where: { eventId, status: 'CONFIRMED' },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true, name: true, photoUrl: true, formAnswers: true,
      leagueTeamId: true, auctionPoints: true, isCaptain: true,
    },
  });
  return regs.map((r) => {
    const a = (r.formAnswers ?? {}) as Record<string, any>;
    const bowling = a.bowlingStyle && a.bowlingStyle !== 'NONE' ? BOWLING_LABEL[a.bowlingStyle] ?? null : null;
    return {
      id: r.id,
      name: r.name,
      photoUrl: r.photoUrl,
      role: a.role ?? null,
      roleLabel: a.role ? ROLE_LABEL[a.role] ?? null : null,
      batting: a.battingHand ? BATTING_LABEL[a.battingHand] ?? null : null,
      bowling,
      jerseyName: typeof a.jerseyName === 'string' ? a.jerseyName : null,
      jerseyNumber: Number.isFinite(Number(a.jerseyNumber)) && a.jerseyNumber !== undefined ? Number(a.jerseyNumber) : null,
      society: typeof a.society === 'string' ? a.society : null,
      teamId: revealSquads ? r.leagueTeamId : null,
      points: revealSquads ? r.auctionPoints : null,
      isCaptain: revealSquads ? r.isCaptain : false,
    };
  });
}

export type TeamCard = {
  id: string;
  name: string;
  shortName: string | null;
  color: string;
  logoUrl: string | null;
  ownerName: string | null;
  ownerPhotoUrl: string | null;
  ownerBio: string | null;
  revealed: boolean;
};

/** Teams/owners. Unrevealed teams are stripped to a placeholder so nothing leaks in the HTML. */
export async function getLeagueTeams(eventId: string, isAdmin = false): Promise<TeamCard[]> {
  const teams = await prisma.leagueTeam.findMany({
    where: { eventId },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });
  return teams.map((t) =>
    t.revealed || isAdmin
      ? {
          id: t.id, name: t.name, shortName: t.shortName, color: t.color, logoUrl: t.logoUrl,
          ownerName: t.ownerName, ownerPhotoUrl: t.ownerPhotoUrl, ownerBio: t.ownerBio, revealed: t.revealed,
        }
      : {
          id: t.id, name: 'Owner to be revealed', shortName: null, color: '#111111', logoUrl: null,
          ownerName: null, ownerPhotoUrl: null, ownerBio: null, revealed: false,
        },
  );
}

const matchSelect = {
  id: true, matchNumber: true, stage: true, scheduledAt: true, overs: true, status: true,
  battingFirst: true, aRuns: true, aWickets: true, aBalls: true, bRuns: true, bWickets: true, bBalls: true,
  ballLog: true, winnerTeamId: true, resultText: true, youtubeUrl: true, teamAId: true, teamBId: true,
  teamA: { select: { id: true, name: true, shortName: true, color: true, logoUrl: true, revealed: true } },
  teamB: { select: { id: true, name: true, shortName: true, color: true, logoUrl: true, revealed: true } },
} as const;

export async function getLeagueMatches(eventId: string) {
  const matches = await prisma.leagueMatch.findMany({
    where: { eventId },
    orderBy: [{ matchNumber: 'asc' }],
    select: matchSelect,
  });
  // Hide identities of unrevealed teams in public payloads.
  return matches.map((m) => ({
    ...m,
    scheduledAt: m.scheduledAt?.toISOString() ?? null,
    ballLog: Array.isArray(m.ballLog) ? (m.ballLog as any[]).slice(-12) : [],
    teamA: m.teamA && !m.teamA.revealed ? { ...m.teamA, name: 'TBA', shortName: 'TBA', logoUrl: null } : m.teamA,
    teamB: m.teamB && !m.teamB.revealed ? { ...m.teamB, name: 'TBA', shortName: 'TBA', logoUrl: null } : m.teamB,
  }));
}

export type LeagueMatchView = Awaited<ReturnType<typeof getLeagueMatches>>[number];

export async function getLeagueVideos(eventId: string) {
  return prisma.leagueVideo.findMany({
    where: { eventId },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    select: {
      id: true, kind: true, title: true, youtubeId: true, createdAt: true,
      registration: { select: { id: true, name: true, photoUrl: true } },
      team: { select: { id: true, name: true, color: true, revealed: true } },
    },
  });
}

export type LeagueVideoView = Awaited<ReturnType<typeof getLeagueVideos>>[number];
