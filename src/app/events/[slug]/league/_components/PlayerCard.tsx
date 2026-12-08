import Image from 'next/image';
import type { PlayerCard as Player, TeamCard } from '@/lib/league-server';
import { formatPoints } from '@/lib/league';

const ROLE_ICON: Record<string, string> = {
  BATSMAN: '🏏',
  BOWLER: '🎯',
  ALL_ROUNDER: '⚡',
  WICKET_KEEPER: '🧤',
};

/** Trading-card style player tile. `team` is only passed once squads are published. */
export function PlayerCard({ player, team, compact = false }: { player: Player; team?: TeamCard | null; compact?: boolean }) {
  const accent = team?.color ?? '#1e3a8a';
  return (
    <article
      className="group relative overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-charcoal/5 transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
    >
      <div className="relative aspect-[4/5] overflow-hidden" style={{ background: `linear-gradient(160deg, ${accent}, #0b1530)` }}>
        {player.photoUrl ? (
          <Image
            src={player.photoUrl}
            alt={player.name}
            fill
            sizes={compact ? '(max-width: 640px) 50vw, 200px' : '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 260px'}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl font-black text-white/30">
            {player.name.slice(0, 1)}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
        {player.jerseyNumber !== null && (
          <div className="absolute right-3 top-2 font-heading text-4xl font-black italic text-white/90 drop-shadow">
            {player.jerseyNumber}
          </div>
        )}
        {player.isCaptain && (
          <div className="absolute left-3 top-3 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-charcoal">
            Captain
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 p-3">
          {player.jerseyName && (
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">{player.jerseyName}</div>
          )}
          <h3 className="font-heading text-lg font-bold leading-tight text-white">{player.name}</h3>
        </div>
      </div>
      <div className="space-y-1.5 p-3">
        {player.roleLabel && (
          <div className="flex items-center gap-1.5 text-sm font-semibold text-charcoal">
            <span aria-hidden>{ROLE_ICON[player.role ?? ''] ?? '🏏'}</span>
            {player.roleLabel}
          </div>
        )}
        {!compact && (
          <div className="text-xs leading-relaxed text-charcoal/55">
            {[player.batting, player.bowling].filter(Boolean).join(' · ')}
          </div>
        )}
        {team ? (
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="truncate rounded-full px-2 py-0.5 text-[11px] font-bold text-white" style={{ background: team.color }}>
              {team.shortName || team.name}
            </span>
            {player.points !== null && (
              <span className="text-[11px] font-bold text-charcoal/60">{formatPoints(player.points, true)} pts</span>
            )}
          </div>
        ) : null}
      </div>
    </article>
  );
}
