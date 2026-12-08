'use client';

import { useMemo, useState } from 'react';
import { PLAYER_ROLES } from '@/lib/cricket';
import type { PlayerCard as Player, TeamCard } from '@/lib/league-server';
import { PlayerCard } from './PlayerCard';
import { Reveal } from '@/components/cricket/Motion';

export function PlayersGrid({ players, teams }: { players: Player[]; teams: TeamCard[] }) {
  const [role, setRole] = useState<string>('ALL');
  const [q, setQ] = useState('');
  const teamById = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams]);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const p of players) if (p.role) c[p.role] = (c[p.role] ?? 0) + 1;
    return c;
  }, [players]);
  const shown = players.filter((p) =>
    (role === 'ALL' || p.role === role) &&
    (!q || `${p.name} ${p.jerseyName ?? ''}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[{ value: 'ALL', label: 'All' }, ...PLAYER_ROLES].map((r) => (
            <button key={r.value} type="button" onClick={() => setRole(r.value)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                role === r.value ? 'bg-[#f2c14e] text-[#0b1530]' : 'bg-white/10 text-white/75 ring-1 ring-white/10 hover:text-white'
              }`}>
              {r.label} <span className="opacity-60">{r.value === 'ALL' ? players.length : counts[r.value] ?? 0}</span>
            </button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search players"
          className="w-full rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#f2c14e] focus:outline-none sm:w-64" />
      </div>
      {shown.length ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 0.06} from="zoom">
              <PlayerCard player={p} team={p.teamId ? teamById.get(p.teamId) : null} />
            </Reveal>
          ))}
        </div>
      ) : (
        <p className="py-10 text-center text-sm text-white/55">No players match.</p>
      )}
    </div>
  );
}
