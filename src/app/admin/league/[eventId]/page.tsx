import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { ROLE_LABEL } from '@/lib/cricket';
import { LeagueManager, type ManagerData } from './LeagueManager';

export const dynamic = 'force-dynamic';

export default async function AdminLeaguePage(props: { params: Promise<{ eventId: string }> }) {
  // Layout redirects non-admins, but pages render in parallel — guard here so no data is streamed.
  const user = await getCurrentUser();
  if (user?.role !== 'ADMIN') notFound();
  const { eventId } = await props.params;
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: {
      id: true, slug: true, title: true, startDate: true, status: true,
      league: true,
      leagueTeams: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] },
      leagueMatches: {
        orderBy: { matchNumber: 'asc' },
        select: { id: true, matchNumber: true, stage: true, teamAId: true, teamBId: true, scheduledAt: true, overs: true, status: true, youtubeUrl: true, resultText: true, aRuns: true, aWickets: true, bRuns: true, bWickets: true },
      },
      leagueVideos: { orderBy: { createdAt: 'desc' }, select: { id: true, kind: true, title: true, youtubeId: true, registrationId: true, teamId: true } },
      registrations: {
        where: { status: 'CONFIRMED' },
        orderBy: { createdAt: 'asc' },
        select: { id: true, name: true, photoUrl: true, formAnswers: true, leagueTeamId: true, auctionPoints: true, isCaptain: true },
      },
      _count: { select: { registrations: true } },
    },
  });
  if (!event) notFound();

  const data: ManagerData = {
    event: { id: event.id, slug: event.slug, title: event.title, status: event.status, startDate: event.startDate.toISOString(), totalRegistrations: event._count.registrations },
    league: event.league
      ? {
          name: event.league.name, tagline: event.league.tagline, teamCount: event.league.teamCount,
          pointsPerTeam: event.league.pointsPerTeam, auctionAt: event.league.auctionAt?.toISOString() ?? null,
          squadsPublished: event.league.squadsPublished, liveStreamUrl: event.league.liveStreamUrl,
          scorerEmails: event.league.scorerEmails,
        }
      : null,
    teams: event.leagueTeams.map(({ createdAt: _c, updatedAt: _u, eventId: _e, ...t }) => t),
    matches: event.leagueMatches.map((m) => ({ ...m, scheduledAt: m.scheduledAt?.toISOString() ?? null })),
    videos: event.leagueVideos,
    players: event.registrations.map((r) => {
      const a = (r.formAnswers ?? {}) as Record<string, any>;
      return {
        id: r.id, name: r.name, photoUrl: r.photoUrl,
        role: a.role ? ROLE_LABEL[a.role] ?? a.role : null,
        jerseyNumber: a.jerseyNumber ?? null,
        teamId: r.leagueTeamId, points: r.auctionPoints, isCaptain: r.isCaptain,
      };
    }),
  };

  return <LeagueManager data={data} />;
}
