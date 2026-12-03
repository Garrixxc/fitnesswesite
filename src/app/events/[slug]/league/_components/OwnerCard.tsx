import Image from 'next/image';
import type { TeamCard } from '@/lib/league-server';

/** Revealed owner/team card, or a mystery card while the owner is still secret. */
export function OwnerCard({ team, index }: { team: TeamCard | null; index: number }) {
  if (!team || !team.revealed) {
    return (
      <article className="relative overflow-hidden rounded-2xl bg-[#0b1530] p-5 text-white ring-1 ring-white/10">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-400/10 blur-2xl" />
        <div className="relative mx-auto flex aspect-square w-full max-w-[180px] items-center justify-center rounded-full bg-gradient-to-b from-white/10 to-white/0 ring-1 ring-white/10">
          <svg viewBox="0 0 64 64" className="h-2/3 w-2/3 text-white/15" fill="currentColor" aria-hidden>
            <circle cx="32" cy="22" r="12" />
            <path d="M8 60c2-14 12-22 24-22s22 8 24 22z" />
          </svg>
          <span className="absolute font-heading text-6xl font-black text-amber-400 [text-shadow:0_0_30px_rgba(251,191,36,.45)]">?</span>
        </div>
        <div className="relative mt-4 text-center">
          <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-300">Owner #{index + 1}</div>
          <div className="mt-1 font-heading text-lg font-bold">Revealing soon</div>
          <div className="mt-1 text-xs text-white/50">Follow this page to find out who&apos;s bidding</div>
        </div>
      </article>
    );
  }
  return (
    <article className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-card ring-1 ring-charcoal/5">
      <div className="absolute inset-x-0 top-0 h-24" style={{ background: `linear-gradient(135deg, ${team.color}, #0b1530)` }} />
      <div className="relative mx-auto mt-4 h-28 w-28 overflow-hidden rounded-full bg-white ring-4 ring-white shadow-lg">
        {team.ownerPhotoUrl ? (
          <Image src={team.ownerPhotoUrl} alt={team.ownerName ?? team.name} fill sizes="112px" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-3xl font-black" style={{ color: team.color }}>
            {(team.ownerName ?? team.name).slice(0, 1)}
          </div>
        )}
      </div>
      <div className="relative mt-3 text-center">
        <div className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: team.color }}>
          {team.name}
        </div>
        <div className="mt-0.5 font-heading text-lg font-bold text-charcoal">{team.ownerName ?? 'Owner'}</div>
        {team.ownerBio && <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-charcoal/60">{team.ownerBio}</p>}
      </div>
    </article>
  );
}
