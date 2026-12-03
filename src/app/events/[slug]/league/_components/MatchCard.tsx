import { formatOvers, ballLabel, STAGE_LABEL, type BallEntry } from '@/lib/league';
import type { LeagueMatchView } from '@/lib/league-server';

type TeamLite = LeagueMatchView['teamA'];

function TeamRow({ team, runs, wickets, balls, batting, winner, started }: {
  team: TeamLite; runs: number; wickets: number; balls: number; batting: boolean; winner: boolean; started: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="h-8 w-1.5 shrink-0 rounded-full" style={{ background: team?.color ?? '#cbd5e1' }} />
        <span className={`truncate font-heading text-base ${winner ? 'font-black text-charcoal' : 'font-semibold text-charcoal/80'}`}>
          {team?.name ?? 'TBA'}
        </span>
        {batting && <span className="shrink-0 rounded bg-amber-400 px-1.5 text-[10px] font-black text-charcoal">BAT</span>}
      </div>
      {started ? (
        <div className="shrink-0 text-right">
          <span className="font-heading text-xl font-black tabular-nums text-charcoal">{runs}/{wickets}</span>
          <span className="ml-1.5 text-xs tabular-nums text-charcoal/50">({formatOvers(balls)})</span>
        </div>
      ) : null}
    </div>
  );
}

/** Scorecard tile. Pure (no hooks) so both server pages and the live poller can render it. */
export function MatchCard({ m }: { m: LeagueMatchView }) {
  const live = m.status === 'LIVE' || m.status === 'INNINGS_BREAK';
  const started = m.status !== 'SCHEDULED';
  const log = (m.ballLog ?? []) as BallEntry[];
  const lastSide = log.length ? log[log.length - 1].t : m.battingFirst;
  const recent = log.filter((b) => b.t === lastSide && b.kind === 'BALL').slice(-6);
  const when = m.scheduledAt
    ? new Date(m.scheduledAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })
    : null;

  return (
    <article className={`rounded-2xl bg-white p-4 shadow-card ring-1 ${live ? 'ring-red-500/40' : 'ring-charcoal/5'}`}>
      <div className="mb-3 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-charcoal/50">
        <span>Match {m.matchNumber} · {STAGE_LABEL[m.stage] ?? m.stage} · {m.overs} overs</span>
        {live ? (
          <span className="flex items-center gap-1.5 text-red-600">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-red-600" /></span>
            {m.status === 'INNINGS_BREAK' ? 'Innings break' : 'Live'}
          </span>
        ) : m.status === 'COMPLETED' ? (
          <span className="text-emerald-700">Result</span>
        ) : m.status === 'ABANDONED' ? (
          <span>Abandoned</span>
        ) : when ? (
          <span>{when}</span>
        ) : (
          <span>Upcoming</span>
        )}
      </div>
      <div className="space-y-2">
        <TeamRow team={m.teamA} runs={m.aRuns} wickets={m.aWickets} balls={m.aBalls}
          batting={m.status === 'LIVE' && lastSide === 'A'} winner={!!m.winnerTeamId && m.winnerTeamId === m.teamAId} started={started} />
        <TeamRow team={m.teamB} runs={m.bRuns} wickets={m.bWickets} balls={m.bBalls}
          batting={m.status === 'LIVE' && lastSide === 'B'} winner={!!m.winnerTeamId && m.winnerTeamId === m.teamBId} started={started} />
      </div>
      {live && recent.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {recent.map((b, i) => {
            const label = ballLabel(b);
            const tone = b.kind === 'BALL' && b.wicket ? 'bg-red-600 text-white'
              : label === '4' || label === '6' ? 'bg-emerald-600 text-white' : 'bg-light-grey text-charcoal';
            return <span key={i} className={`min-w-7 rounded-full px-2 py-0.5 text-center text-xs font-bold ${tone}`}>{label}</span>;
          })}
        </div>
      )}
      {m.resultText && <p className="mt-3 text-sm font-semibold text-emerald-700">{m.resultText}</p>}
      {m.youtubeUrl && (
        <a href={m.youtubeUrl} target="_blank" rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:underline">
          ▶ {live ? 'Watch live on YouTube' : 'Watch on YouTube'}
        </a>
      )}
    </article>
  );
}
