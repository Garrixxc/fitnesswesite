import { prisma } from '@/lib/prisma';
import { LeagueTeamSchema } from '@/lib/league';
import { leagueAdmin, invalid, audit, ok } from '@/lib/league-admin';

export const dynamic = 'force-dynamic';

type P = { params: Promise<{ eventId: string; teamId: string }> };

/** PATCH /api/admin/league/[eventId]/teams/[teamId] — edit or reveal an owner/team. */
export async function PATCH(req: Request, props: P) {
  const { eventId, teamId } = await props.params;
  return leagueAdmin(req, 'league team update', async (admin, body) => {
    const parsed = LeagueTeamSchema.partial().safeParse(body);
    if (!parsed.success) return invalid(parsed.error.issues);
    const before = await prisma.leagueTeam.findFirstOrThrow({ where: { id: teamId, eventId } });
    const team = await prisma.leagueTeam.update({ where: { id: before.id }, data: parsed.data });
    await audit(req, admin.id, 'league.team.update', 'LeagueTeam', team.id, parsed.data, { revealed: before.revealed });
    return ok({ team });
  });
}

/** DELETE — removes the team; its players return to the unsold pool. */
export async function DELETE(req: Request, props: P) {
  const { eventId, teamId } = await props.params;
  return leagueAdmin(req, 'league team delete', async (admin) => {
    const team = await prisma.leagueTeam.findFirstOrThrow({ where: { id: teamId, eventId } });
    await prisma.$transaction([
      prisma.registration.updateMany({ where: { leagueTeamId: team.id }, data: { auctionPoints: null, isCaptain: false } }),
      prisma.leagueTeam.delete({ where: { id: team.id } }),
    ]);
    await audit(req, admin.id, 'league.team.delete', 'LeagueTeam', team.id, null, { name: team.name });
    return ok();
  });
}
