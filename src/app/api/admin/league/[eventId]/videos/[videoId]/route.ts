import { prisma } from '@/lib/prisma';
import { leagueAdmin, audit, ok } from '@/lib/league-admin';

export const dynamic = 'force-dynamic';

export async function DELETE(req: Request, props: { params: Promise<{ eventId: string; videoId: string }> }) {
  const { eventId, videoId } = await props.params;
  return leagueAdmin(req, 'league video delete', async (admin) => {
    const video = await prisma.leagueVideo.findFirstOrThrow({ where: { id: videoId, eventId } });
    await prisma.leagueVideo.delete({ where: { id: video.id } });
    await audit(req, admin.id, 'league.video.delete', 'LeagueVideo', video.id, null, { title: video.title });
    return ok();
  });
}
