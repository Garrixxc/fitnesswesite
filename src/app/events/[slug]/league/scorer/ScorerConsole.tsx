'use client';

import { useState } from 'react';
import { Loader2, Undo2 } from 'lucide-react';
import { formatOvers, ballLabel, type BallEntry, type Side } from '@/lib/league';
import type { LeagueMatchView } from '@/lib/league-server';

type Extra = 'WD' | 'NB' | 'B' | 'LB' | null;

export function ScorerConsole({ slug, initial }: { slug: string; initial: LeagueMatchView[] }) {
  const [matches, setMatches] = useState(initial);
  const firstActive = initial.find((m) => m.status === 'LIVE' || m.status === 'INNINGS_BREAK') ?? initial.find((m) => m.status === 'SCHEDULED');
  const [selectedId, setSelectedId] = useState<string | null>(firstActive?.id ?? initial[0]?.id ?? null);
  const [extra, setExtra] = useState<Extra>(null);
  const [wicket, setWicket] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const m = matches.find((x) => x.id === selectedId) ?? null;

  async function refresh() {
    const res = await fetch(`/api/events/${slug}/league/live`, { cache: 'no-store' });
    if (res.ok) setMatches((await res.json()).matches);
  }

  async function send(body: Record<string, unknown>) {
    if (!m || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/league/matches/${m.id}/score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error?.message || 'Update failed');
        await refresh();
        return;
      }
      const u = data.match;
      setMatches((all) => all.map((x) => (x.id === u.id
        ? { ...x, ...u, ballLog: Array.isArray(u.ballLog) ? u.ballLog.slice(-12) : [] }
        : x)));
      setExtra(null);
      setWicket(false);
    } catch {
      setError('Network error — check your connection and try again');
    } finally {
      setBusy(false);
    }
  }

  if (!matches.length) {
    return <p className="rounded-2xl bg-white p-8 text-center text-sm text-charcoal/60 shadow-card">No matches yet. Create fixtures in the admin league manager.</p>;
  }

  const log = (m?.ballLog ?? []) as BallEntry[];
  const first = (m?.battingFirst as Side | null) ?? null;
  const batting: Side | null = log.length ? log[log.length - 1].t : first;
  const bowlingSide: Side | null = batting ? (batting === 'A' ? 'B' : 'A') : null;
  const teamName = (s: Side) => (s === 'A' ? m?.teamA?.name : m?.teamB?.name) ?? `Team ${s}`;
  const runs = (s: Side) => (s === 'A' ? m!.aRuns : m!.bRuns);
  const wkts = (s: Side) => (s === 'A' ? m!.aWickets : m!.bWickets);
  const balls = (s: Side) => (s === 'A' ? m!.aBalls : m!.bBalls);
  const secondInnings = !!first && batting !== first;
  const target = secondInnings && bowlingSide ? runs(bowlingSide) + 1 : null;
  const live = m?.status === 'LIVE';

  const ball = (r: number) => send({ action: 'ball', entry: { t: batting, kind: 'BALL', runs: r, ...(extra ? { extra } : {}), ...(wicket ? { wicket: true } : {}) } });

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <select value={selectedId ?? ''} onChange={(e) => setSelectedId(e.target.value)}
        className="w-full rounded-xl border border-charcoal/15 bg-white px-4 py-3 text-sm font-semibold">
        {matches.map((x) => (
          <option key={x.id} value={x.id}>
            Match {x.matchNumber}: {x.teamA?.name ?? 'TBA'} vs {x.teamB?.name ?? 'TBA'} · {x.status.replace('_', ' ').toLowerCase()}
          </option>
        ))}
      </select>

      {m && (
        <div className="rounded-3xl bg-[#0b1530] p-5 text-white">
          {(['A', 'B'] as const).map((s) => (
            <div key={s} className={`flex items-center justify-between py-1.5 ${batting === s && live ? '' : 'opacity-60'}`}>
              <span className="font-heading text-lg font-bold">{teamName(s)} {batting === s && m.status !== 'SCHEDULED' && <span className="ml-1 rounded bg-amber-400 px-1.5 text-[10px] font-black text-charcoal">BAT</span>}</span>
              <span className="font-heading text-2xl font-black tabular-nums">{runs(s)}/{wkts(s)} <span className="text-sm font-semibold text-white/60">({formatOvers(balls(s))}/{m.overs})</span></span>
            </div>
          ))}
          {target !== null && batting && live && (
            <p className="mt-2 text-sm text-amber-300">
              Need {Math.max(0, target - runs(batting))} from {Math.max(0, m.overs * 6 - balls(batting))} balls
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {log.filter((b) => b.kind === 'BALL').slice(-8).map((b, i) => (
              <span key={i} className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-bold">{ballLabel(b)}</span>
            ))}
          </div>
          {m.resultText && <p className="mt-3 font-semibold text-emerald-300">{m.resultText}</p>}
        </div>
      )}

      {error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>}

      {m?.status === 'SCHEDULED' && (
        <div className="rounded-2xl bg-white p-4 shadow-card">
          <p className="mb-3 text-sm font-semibold text-charcoal">Who bats first?</p>
          <div className="grid grid-cols-2 gap-3">
            {(['A', 'B'] as const).map((s) => (
              <button key={s} disabled={busy} onClick={() => send({ action: 'start', battingFirst: s })}
                className="rounded-xl bg-charcoal px-4 py-4 text-sm font-bold text-white disabled:opacity-50">
                {teamName(s)}
              </button>
            ))}
          </div>
        </div>
      )}

      {live && (
        <div className="space-y-3 rounded-2xl bg-white p-4 shadow-card">
          <div className="flex flex-wrap gap-2">
            {([['WD', 'Wide'], ['NB', 'No-ball'], ['B', 'Bye'], ['LB', 'Leg-bye']] as const).map(([v, label]) => (
              <button key={v} type="button" onClick={() => setExtra(extra === v ? null : v)}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ${extra === v ? 'bg-amber-400 ring-amber-400' : 'ring-charcoal/15'}`}>
                {label}
              </button>
            ))}
            <button type="button" onClick={() => setWicket(!wicket)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ${wicket ? 'bg-red-600 text-white ring-red-600' : 'ring-charcoal/15'}`}>
              Wicket
            </button>
          </div>
          <p className="text-xs text-charcoal/50">
            {extra || wicket ? `Next tap records: ${[extra && { WD: 'wide', NB: 'no-ball', B: 'bye', LB: 'leg-bye' }[extra], wicket && 'wicket'].filter(Boolean).join(' + ')} + runs` : 'Tap the runs scored off this ball'}
          </p>
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3, 4, 6].map((r) => (
              <button key={r} disabled={busy} onClick={() => ball(r)}
                className={`rounded-2xl py-5 font-heading text-2xl font-black disabled:opacity-50 ${r === 4 || r === 6 ? 'bg-emerald-600 text-white' : 'bg-light-grey text-charcoal'}`}>
                {r}
              </button>
            ))}
            <button disabled={busy} onClick={() => send({ action: 'ball', entry: { t: batting, kind: 'BALL', runs: 0, wicket: true } })}
              className="rounded-2xl bg-red-600 py-5 font-heading text-2xl font-black text-white disabled:opacity-50">W</button>
            <button disabled={busy} onClick={() => send({ action: 'ball', entry: { t: batting, kind: 'BALL', runs: 0, extra: 'WD' } })}
              className="rounded-2xl bg-amber-100 py-5 font-heading text-xl font-black text-charcoal disabled:opacity-50">Wd</button>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button disabled={busy || !log.length} onClick={() => send({ action: 'undo' })}
              className="flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold ring-1 ring-charcoal/15 disabled:opacity-40">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Undo2 className="h-4 w-4" />} Undo last ball
            </button>
            {!secondInnings ? (
              <button disabled={busy} onClick={() => confirm('End the first innings?') && send({ action: 'inningsBreak' })}
                className="rounded-xl bg-charcoal py-3 text-sm font-bold text-white disabled:opacity-50">End innings</button>
            ) : (
              <button disabled={busy} onClick={() => confirm('End the match and record the result?') && send({ action: 'finish' })}
                className="rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white disabled:opacity-50">Finish match</button>
            )}
          </div>
        </div>
      )}

      {m?.status === 'INNINGS_BREAK' && (
        <div className="grid grid-cols-2 gap-2">
          <button disabled={busy} onClick={() => send({ action: 'undo' })}
            className="rounded-xl py-3 text-sm font-bold ring-1 ring-charcoal/15 disabled:opacity-40">Undo last ball</button>
          <button disabled={busy} onClick={() => send({ action: 'secondInnings' })}
            className="rounded-xl bg-charcoal py-3 text-sm font-bold text-white disabled:opacity-50">
            Start 2nd innings{bowlingSide ? ` (${teamName(bowlingSide)} bat)` : ''}
          </button>
        </div>
      )}

      {m && (m.status === 'COMPLETED' || m.status === 'ABANDONED') && (
        <button disabled={busy} onClick={() => confirm('Reopen this match for corrections?') && send({ action: 'reopen' })}
          className="w-full rounded-xl py-3 text-sm font-bold ring-1 ring-charcoal/15">Reopen match</button>
      )}

      {m && (live || m.status === 'INNINGS_BREAK') && (
        <button disabled={busy} onClick={() => confirm('Mark this match as abandoned?') && send({ action: 'abandon' })}
          className="w-full text-center text-xs font-semibold text-charcoal/45 underline">Abandon match</button>
      )}
    </div>
  );
}
