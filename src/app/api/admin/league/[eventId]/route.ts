import { prisma } from '@/lib/prisma';
import { errorResponse } from '@/lib/rbac';
import { LeagueConfigSchema } from '@/lib/league';
import { leagueAdmin, invalid, audit, ok } from '@/lib/league-admin';

export const dynamic = 'force-dynamic';

/** PUT /api/admin/league/[eventId] — create or update the league settings for an event. */
export async function PUT(req: Request, props: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await props.params;
  return leagueAdmin(req, 'league config', async (admin, body) => {
    const parsed = LeagueConfigSchema.safeParse(body);
    if (!parsed.success) return invalid(parsed.error.issues);
    const event = await prisma.event.findUnique({ where: { id: eventId }, select: { id: true } });
    if (!event) return errorResponse(404, 'NOT_FOUND', 'Event not found');
    const league = await prisma.leagueConfig.upsert({
      where: { eventId },
      create: { eventId, ...parsed.data },
      update: parsed.data,
    });
    await audit(req, admin.id, 'league.config.save', 'LeagueConfig', league.id, parsed.data);
    return ok({ league });
  });
}
