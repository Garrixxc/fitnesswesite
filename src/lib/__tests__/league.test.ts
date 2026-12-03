import { describe, it, expect } from 'vitest';
import {
  scoreFromLog, formatOvers, decideResult, pointsTable, parseYouTubeId, ballLabel, type BallEntry,
} from '../league';

describe('live scoring', () => {
  it('counts runs, extras, wickets and legal balls', () => {
    const log: BallEntry[] = [
      { t: 'A', kind: 'BALL', runs: 4 },
      { t: 'A', kind: 'BALL', runs: 0, extra: 'WD' },
      { t: 'A', kind: 'BALL', runs: 2, extra: 'NB' },
      { t: 'A', kind: 'BALL', runs: 0, wicket: true },
      { t: 'A', kind: 'BALL', runs: 1, extra: 'LB' },
      { t: 'B', kind: 'BALL', runs: 6 },
    ];
    const s = scoreFromLog(log);
    expect(s.A).toEqual({ runs: 4 + 1 + 3 + 0 + 1, wickets: 1, balls: 3 });
    expect(s.B).toEqual({ runs: 6, wickets: 0, balls: 1 });
  });

  it('applies manual adjustments and never goes negative', () => {
    const s = scoreFromLog([
      { t: 'A', kind: 'BALL', runs: 2 },
      { t: 'A', kind: 'ADJ', runs: -5, wickets: 1, balls: 0 },
    ]);
    expect(s.A).toEqual({ runs: 0, wickets: 1, balls: 1 });
  });

  it('formats overs and ball labels', () => {
    expect(formatOvers(0)).toBe('0.0');
    expect(formatOvers(14)).toBe('2.2');
    expect(ballLabel({ t: 'A', kind: 'BALL', runs: 0, wicket: true })).toBe('W');
    expect(ballLabel({ t: 'A', kind: 'BALL', runs: 0, extra: 'WD' })).toBe('Wd');
    expect(ballLabel({ t: 'A', kind: 'BALL', runs: 6 })).toBe('6');
  });

  it('decides results for defend, chase and tie', () => {
    const names = { A: 'Blasters', B: 'Titans' };
    expect(decideResult({ A: { runs: 60, wickets: 3, balls: 36 }, B: { runs: 50, wickets: 5, balls: 36 } }, 'A', 6, names))
      .toEqual({ winner: 'A', text: 'Blasters won by 10 runs' });
    expect(decideResult({ A: { runs: 60, wickets: 3, balls: 36 }, B: { runs: 61, wickets: 2, balls: 30 } }, 'A', 6, names))
      .toEqual({ winner: 'B', text: 'Titans won with 6 balls to spare' });
    expect(decideResult({ A: { runs: 40, wickets: 3, balls: 36 }, B: { runs: 40, wickets: 2, balls: 36 } }, 'B', 6, names).winner)
      .toBeNull();
  });
});

describe('points table', () => {
  it('awards points and orders by points then NRR', () => {
    const base = { stage: 'LEAGUE', status: 'COMPLETED' };
    const rows = pointsTable(['x', 'y', 'z'], [
      { ...base, teamAId: 'x', teamBId: 'y', winnerTeamId: 'x', aRuns: 60, aBalls: 36, bRuns: 40, bBalls: 36 },
      { ...base, teamAId: 'y', teamBId: 'z', winnerTeamId: 'y', aRuns: 50, aBalls: 36, bRuns: 49, bBalls: 36 },
      { ...base, teamAId: 'x', teamBId: 'z', winnerTeamId: null, aRuns: 30, aBalls: 36, bRuns: 30, bBalls: 36 },
      { ...base, stage: 'FINAL', teamAId: 'x', teamBId: 'y', winnerTeamId: 'y', aRuns: 1, aBalls: 6, bRuns: 2, bBalls: 1 },
      { ...base, status: 'LIVE', teamAId: 'z', teamBId: 'y', winnerTeamId: null, aRuns: 10, aBalls: 6, bRuns: 0, bBalls: 0 },
    ]);
    expect(rows.map((r) => r.teamId)).toEqual(['x', 'y', 'z']);
    expect(rows[0]).toMatchObject({ played: 2, won: 1, tied: 1, points: 3 });
    expect(rows[1]).toMatchObject({ played: 2, won: 1, lost: 1, points: 2 });
    expect(rows[2]).toMatchObject({ played: 2, lost: 1, tied: 1, points: 1 });
  });
});

describe('youtube ids', () => {
  it('parses common URL shapes', () => {
    const id = 'dQw4w9WgXcQ';
    for (const u of [
      id,
      `https://www.youtube.com/watch?v=${id}&t=10`,
      `https://youtu.be/${id}`,
      `https://www.youtube.com/live/${id}?si=abc`,
      `https://youtube.com/shorts/${id}`,
      `https://m.youtube.com/watch?v=${id}`,
    ]) expect(parseYouTubeId(u)).toBe(id);
    expect(parseYouTubeId('https://example.com/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(parseYouTubeId('hello')).toBeNull();
  });
});
