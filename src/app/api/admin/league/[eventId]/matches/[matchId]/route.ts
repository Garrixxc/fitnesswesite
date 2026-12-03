import { prisma } from '@/lib/prisma';
import { errorResponse } from '@/lib/rbac';
import { LeagueMatchSchema } from '@/lib/league';
import { leagueAdmin, invalid, audit, ok } from '@/lib/league-admin';

export const dynamic = 'force-dynamic';

type P = { params: Promise<{ eventId: string; matchId: string }> };

/** PATCH /api/admin/league/[eventId]/matches/[matchId] — edit fixture details (not the live score). */
export async function PATCH(req: Request, props: P) {
  const { eventId, matchId } = await props.params;
  return leagueAdmin(req, 'league match update', async (admin, body) => {
    const parsed = LeagueMatchSchema.safeParse(body);
    if (!parsed.success) return invalid(parsed.error.issues);
    const ids = [parsed.data.teamAId, parsed.data.teamBId].filter(Boolean) as string[];
    if (ids.length && (await prisma.leagueTeam.count({ where: { id: { in: ids }, eventId } })) !== ids.length) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Unknown team');
    }
    const existing = await prisma.leagueMatch.findFirstOrThrow({ where: { id: matchId, eventId } });
    const match = await prisma.leagueMatch.update({ where: { id: existing.id }, data: parsed.data });
    await audit(req, admin.id, 'league.match.update', 'LeagueMatch', match.id, parsed.data);
    return ok({ match });
  });
}

export async function DELETE(req: Request, props: P) {
  const { eventId, matchId } = await props.params;
  return leagueAdmin(req, 'league match delete', async (admin) => {
    const existing = await prisma.leagueMatch.findFirstOrThrow({ where: { id: matchId, eventId } });
    await prisma.leagueMatch.delete({ where: { id: existing.id } });
    await audit(req, admin.id, 'league.match.delete', 'LeagueMatch', existing.id, null, { matchNumber: existing.matchNumber });
    return ok();
  });
}
