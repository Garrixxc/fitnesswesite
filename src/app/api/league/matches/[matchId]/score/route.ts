import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, errorResponse } from '@/lib/rbac';
import { logger } from '@/lib/logger';
import { BallEntrySchema, scoreFromLog, decideResult, type BallEntry, type Side } from '@/lib/league';
import { rateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const BodySchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('start'), battingFirst: z.enum(['A', 'B']) }),
  z.object({ action: z.literal('ball'), entry: BallEntrySchema }),
  z.object({ action: z.literal('undo') }),
  z.object({ action: z.literal('inningsBreak') }),
  z.object({ action: z.literal('secondInnings') }),
  z.object({ action: z.literal('finish'), resultText: z.string().trim().max(160).optional() }),
  z.object({ action: z.literal('abandon') }),
  z.object({ action: z.literal('reopen') }),
]);

const other = (s: Side): Side => (s === 'A' ? 'B' : 'A');

/**
 * POST /api/league/matches/[matchId]/score
 * Live scorer actions. Allowed for admins and the league's scorer emails.
 * Totals are always recomputed from the ball log, so undo is exact.
 */
export async function POST(req: Request, props: { params: Promise<{ matchId: string }> }) {
  const { matchId } = await props.params;
  try {
    const user = await requireAuth();
    const parsed = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return errorResponse(400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid input');
    const body = parsed.data;

    const match = await prisma.leagueMatch.findUnique({
      where: { id: matchId },
      include: {
        event: { select: { league: { select: { scorerEmails: true } } } },
        teamA: { select: { name: true } },
        teamB: { select: { name: true } },
      },
    });
    if (!match) return errorResponse(404, 'NOT_FOUND', 'Match not found');
    const email = user.email?.toLowerCase();
    const allowed = user.role === 'ADMIN' || (!!email && !!match.event.league?.scorerEmails.includes(email));
    if (!allowed) return errorResponse(403, 'FORBIDDEN', 'You are not a scorer for this league');

    const rl = await rateLimit(user.id, 'league-score', 600, 600);
    if (!rl.ok) return errorResponse(429, 'RATE_LIMITED', 'Too many updates, slow down');

    let log = (Array.isArray(match.ballLog) ? match.ballLog : []) as BallEntry[];
    const data: Record<string, unknown> = {};
    const first = (match.battingFirst as Side | null) ?? null;

    switch (body.action) {
      case 'start':
        if (match.status !== 'SCHEDULED') return errorResponse(409, 'BAD_STATE', 'Match already started');
        if (!match.teamAId || !match.teamBId) return errorResponse(409, 'BAD_STATE', 'Set both teams before starting');
        data.status = 'LIVE';
        data.battingFirst = body.battingFirst;
        break;
      case 'ball': {
        if (match.status !== 'LIVE') return errorResponse(409, 'BAD_STATE', 'Match is not live');
        log = [...log, { ...body.entry, at: new Date().toISOString() } as BallEntry];
        break;
      }
      case 'undo':
        if (!log.length) return errorResponse(409, 'BAD_STATE', 'Nothing to undo');
        log = log.slice(0, -1);
        break;
      case 'inningsBreak':
        if (match.status !== 'LIVE') return errorResponse(409, 'BAD_STATE', 'Match is not live');
        data.status = 'INNINGS_BREAK';
        break;
      case 'secondInnings':
        if (match.status !== 'INNINGS_BREAK' || !first) return errorResponse(409, 'BAD_STATE', 'End the first innings first');
        // Zero adjustment marks the switch of batting side even before the first ball is bowled.
        log = [...log, { t: other(first), kind: 'ADJ', runs: 0, wickets: 0, balls: 0, at: new Date().toISOString() }];
        data.status = 'LIVE';
        break;
      case 'finish': {
        if (match.status !== 'LIVE' && match.status !== 'INNINGS_BREAK') return errorResponse(409, 'BAD_STATE', 'Match is not in progress');
        const score = scoreFromLog(log);
        const names = { A: match.teamA?.name ?? 'Team A', B: match.teamB?.name ?? 'Team B' };
        const r = decideResult(score, first ?? 'A', match.overs, names);
        data.status = 'COMPLETED';
        data.winnerTeamId = r.winner === 'A' ? match.teamAId : r.winner === 'B' ? match.teamBId : null;
        data.resultText = body.resultText || r.text;
        break;
      }
      case 'abandon':
        data.status = 'ABANDONED';
        data.winnerTeamId = null;
        data.resultText = 'Match abandoned';
        break;
      case 'reopen':
        if (match.status !== 'COMPLETED' && match.status !== 'ABANDONED') return errorResponse(409, 'BAD_STATE', 'Match is not finished');
        data.status = 'LIVE';
        data.winnerTeamId = null;
        data.resultText = null;
        break;
    }

    const s = scoreFromLog(log);
    // Optimistic concurrency: if another scorer device updated in between, reject so the UI refreshes.
    const res = await prisma.leagueMatch.updateMany({
      where: { id: matchId, updatedAt: match.updatedAt },
      data: {
        ...data,
        ballLog: log as any,
        aRuns: s.A.runs, aWickets: s.A.wickets, aBalls: s.A.balls,
        bRuns: s.B.runs, bWickets: s.B.wickets, bBalls: s.B.balls,
      },
    });
    if (res.count === 0) return errorResponse(409, 'STALE', 'Score changed on another device — refreshed');

    const updated = await prisma.leagueMatch.findUnique({
      where: { id: matchId },
      select: {
        id: true, status: true, battingFirst: true, winnerTeamId: true, resultText: true, ballLog: true,
        aRuns: true, aWickets: true, aBalls: true, bRuns: true, bWickets: true, bBalls: true,
      },
    });
    return NextResponse.json({ match: updated });
  } catch (error: any) {
    if (error instanceof AuthError) return errorResponse(error.status, error.code, error.message);
    logger.error('league score error', { error });
    return errorResponse(500, 'SERVER_ERROR', 'Something went wrong');
  }
}
