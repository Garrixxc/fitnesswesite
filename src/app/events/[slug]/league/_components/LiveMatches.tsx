'use client';

import { useEffect, useState } from 'react';
import type { LeagueMatchView } from '@/lib/league-server';
import { MatchCard } from './MatchCard';

const POLL_MS = 8000;

/**
 * Renders matches and keeps them fresh while anything is live.
 * `filter` picks which matches to show ('live' for the overview banner).
 */
export function LiveMatches({ slug, initial, filter = 'all', emptyText }: {
  slug: string;
  initial: LeagueMatchView[];
  filter?: 'all' | 'live';
  emptyText?: string;
}) {
  const [matches, setMatches] = useState(initial);
  const anyLive = matches.some((m) => m.status === 'LIVE' || m.status === 'INNINGS_BREAK');

  useEffect(() => {
    if (!anyLive) return;
    let stopped = false;
    const tick = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch(`/api/events/${slug}/league/live`, { cache: 'no-store' });
        if (res.ok && !stopped) setMatches((await res.json()).matches);
      } catch {
        /* keep last known scores */
      }
    };
    const id = setInterval(tick, POLL_MS);
    return () => { stopped = true; clearInterval(id); };
  }, [slug, anyLive]);

  const shown = filter === 'live'
    ? matches.filter((m) => m.status === 'LIVE' || m.status === 'INNINGS_BREAK')
    : matches;

  if (!shown.length) return emptyText ? <p className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-white/60">{emptyText}</p> : null;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {shown.map((m) => <MatchCard key={m.id} m={m} />)}
    </div>
  );
}
