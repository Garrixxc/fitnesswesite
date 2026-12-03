import { prisma } from '@/lib/prisma';
import { errorResponse } from '@/lib/rbac';
import { LeagueTeamSchema } from '@/lib/league';
import { leagueAdmin, invalid, audit, ok } from '@/lib/league-admin';

export const dynamic = 'force-dynamic';

/** POST /api/admin/league/[eventId]/teams — add a team/owner (hidden until revealed). */
export async function POST(req: Request, props: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await props.params;
  return leagueAdmin(req, 'league team create', async (admin, body) => {
    const parsed = LeagueTeamSchema.safeParse(body);
    if (!parsed.success) return invalid(parsed.error.issues);
    const league = await prisma.leagueConfig.findUnique({ where: { eventId }, select: { id: true } });
    if (!league) return errorResponse(409, 'NO_LEAGUE', 'Save the league settings first');
    const team = await prisma.leagueTeam.create({ data: { eventId, ...parsed.data } });
    await audit(req, admin.id, 'league.team.create', 'LeagueTeam', team.id, parsed.data);
    return ok({ team });
  });
}
