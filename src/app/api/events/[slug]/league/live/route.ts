import { NextResponse } from 'next/server';
import { getLeagueBySlug, getLeagueMatches } from '@/lib/league-server';
import { errorResponse } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

/** GET /api/events/[slug]/league/live — current match scores, polled by the league hub. */
export async function GET(_req: Request, props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const ctx = await getLeagueBySlug(slug);
  if (!ctx) return errorResponse(404, 'NOT_FOUND', 'League not found');
  const matches = await getLeagueMatches(ctx.event.id);
  return NextResponse.json({ matches }, { headers: { 'Cache-Control': 'no-store' } });
}
