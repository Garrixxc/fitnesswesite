import { prisma } from '@/lib/prisma';
import { errorResponse } from '@/lib/rbac';
import { LeagueMatchSchema } from '@/lib/league';
import { leagueAdmin, invalid, audit, ok } from '@/lib/league-admin';

export const dynamic = 'force-dynamic';

/** POST /api/admin/league/[eventId]/matches — add a fixture. */
export async function POST(req: Request, props: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await props.params;
  return leagueAdmin(req, 'league match create', async (admin, body) => {
    const parsed = LeagueMatchSchema.safeParse(body);
    if (!parsed.success) return invalid(parsed.error.issues);
    const ids = [parsed.data.teamAId, parsed.data.teamBId].filter(Boolean) as string[];
    if (ids.length && (await prisma.leagueTeam.count({ where: { id: { in: ids }, eventId } })) !== ids.length) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Unknown team');
    }
    const match = await prisma.leagueMatch.create({ data: { eventId, ...parsed.data } });
    await audit(req, admin.id, 'league.match.create', 'LeagueMatch', match.id, parsed.data);
    return ok({ match });
  });
}
