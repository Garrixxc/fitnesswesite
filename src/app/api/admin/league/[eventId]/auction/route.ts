import { prisma } from '@/lib/prisma';
import { errorResponse } from '@/lib/rbac';
import { AuctionSaleSchema } from '@/lib/league';
import { leagueAdmin, invalid, audit, ok } from '@/lib/league-admin';

export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/league/[eventId]/auction
 * Record a sale (player → team for N points), or send a player back to the pool (teamId null).
 * Rejects sales that would take a team over its points purse.
 */
export async function POST(req: Request, props: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await props.params;
  return leagueAdmin(req, 'league auction', async (admin, body) => {
    const parsed = AuctionSaleSchema.safeParse(body);
    if (!parsed.success) return invalid(parsed.error.issues);
    const { registrationId, teamId, points, isCaptain } = parsed.data;

    const [reg, league] = await Promise.all([
      prisma.registration.findFirst({ where: { id: registrationId, eventId }, select: { id: true, status: true, leagueTeamId: true, auctionPoints: true } }),
      prisma.leagueConfig.findUnique({ where: { eventId }, select: { pointsPerTeam: true } }),
    ]);
    if (!reg) return errorResponse(404, 'NOT_FOUND', 'Player not found in this event');
    if (!league) return errorResponse(409, 'NO_LEAGUE', 'Save the league settings first');
    if (reg.status !== 'CONFIRMED') return errorResponse(409, 'NOT_CONFIRMED', 'Only confirmed (paid) players can be sold');

    if (teamId) {
      const team = await prisma.leagueTeam.findFirst({ where: { id: teamId, eventId }, select: { id: true } });
      if (!team) return errorResponse(404, 'NOT_FOUND', 'Team not found');
      const spent = await prisma.registration.aggregate({
        where: { eventId, leagueTeamId: teamId, NOT: { id: registrationId } },
        _sum: { auctionPoints: true },
      });
      const total = (spent._sum.auctionPoints ?? 0) + (points ?? 0);
      if (total > league.pointsPerTeam) {
        return errorResponse(409, 'OVER_BUDGET', `That takes the team to ${total} of ${league.pointsPerTeam} points`);
      }
    }

    const ops = [];
    if (teamId && isCaptain) {
      ops.push(prisma.registration.updateMany({ where: { eventId, leagueTeamId: teamId, isCaptain: true }, data: { isCaptain: false } }));
    }
    ops.push(prisma.registration.update({
      where: { id: registrationId },
      data: teamId
        ? { leagueTeamId: teamId, auctionPoints: points ?? 0, isCaptain }
        : { leagueTeamId: null, auctionPoints: null, isCaptain: false },
    }));
    await prisma.$transaction(ops);
    await audit(req, admin.id, teamId ? 'league.auction.sell' : 'league.auction.unsell', 'Registration', registrationId,
      { teamId, points, isCaptain }, { teamId: reg.leagueTeamId, points: reg.auctionPoints });
    return ok();
  });
}
