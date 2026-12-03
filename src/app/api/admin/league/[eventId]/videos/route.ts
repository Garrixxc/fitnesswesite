import { prisma } from '@/lib/prisma';
import { errorResponse } from '@/lib/rbac';
import { LeagueVideoSchema, parseYouTubeId } from '@/lib/league';
import { leagueAdmin, invalid, audit, ok } from '@/lib/league-admin';

export const dynamic = 'force-dynamic';

/** POST /api/admin/league/[eventId]/videos — add a YouTube interview / live stream / highlight. */
export async function POST(req: Request, props: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await props.params;
  return leagueAdmin(req, 'league video create', async (admin, body) => {
    const parsed = LeagueVideoSchema.safeParse(body);
    if (!parsed.success) return invalid(parsed.error.issues);
    const youtubeId = parseYouTubeId(parsed.data.url);
    if (!youtubeId) return errorResponse(400, 'VALIDATION_ERROR', 'Paste a YouTube video or live link');
    if (parsed.data.registrationId) {
      const reg = await prisma.registration.findFirst({ where: { id: parsed.data.registrationId, eventId }, select: { id: true } });
      if (!reg) return errorResponse(400, 'VALIDATION_ERROR', 'Unknown player');
    }
    if (parsed.data.teamId) {
      const team = await prisma.leagueTeam.findFirst({ where: { id: parsed.data.teamId, eventId }, select: { id: true } });
      if (!team) return errorResponse(400, 'VALIDATION_ERROR', 'Unknown team');
    }
    const video = await prisma.leagueVideo.create({
      data: {
        eventId,
        kind: parsed.data.kind,
        title: parsed.data.title,
        youtubeId,
        registrationId: parsed.data.registrationId ?? null,
        teamId: parsed.data.teamId ?? null,
      },
    });
    await audit(req, admin.id, 'league.video.create', 'LeagueVideo', video.id, { ...parsed.data, youtubeId });
    return ok({ video });
  });
}
