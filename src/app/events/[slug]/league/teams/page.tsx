import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLeagueBySlug, getLeaguePlayers, getLeagueTeams } from '@/lib/league-server';
import { OwnerCard } from '../_components/OwnerCard';
import { PlayerCard } from '../_components/PlayerCard';
import { Reveal } from '@/components/cricket/Motion';
import t from '@/components/cricket/theme.module.css';
import { formatPoints } from '@/lib/league';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const ctx = await getLeagueBySlug(slug);
  return { title: ctx ? `Owners & Teams — ${ctx.league.name}` : 'League not found' };
}

export default async function LeagueTeamsPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const ctx = await getLeagueBySlug(slug);
  if (!ctx) notFound();
  const { event, league } = ctx;
  const [teams, players] = await Promise.all([
    getLeagueTeams(event.id),
    getLeaguePlayers(event.id, league.squadsPublished),
  ]);
  const ownerSlots = Math.max(league.teamCount, teams.length);

  if (!league.squadsPublished) {
    const auctionDate = league.auctionAt?.toLocaleString('en-IN', {
      weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata',
    });
    return (
      <div className="space-y-8">
        <div>
          <h2 className={`${t.display} text-4xl text-white sm:text-5xl`}>Team owners</h2>
          <p className="mt-1 max-w-2xl text-sm text-white/65">
            {ownerSlots} owners will build their squads at a live auction, each with {formatPoints(league.pointsPerTeam)} points to spend.
            Owners are revealed here one by one.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: ownerSlots }, (_, i) => (
            <Reveal key={i} delay={i * 0.08} from="zoom"><OwnerCard team={teams[i] ?? null} index={i} /></Reveal>
          ))}
        </div>
        <div className="rounded-2xl border border-[#f2c14e]/30 bg-gradient-to-br from-[#13245a] to-[#0b1530] p-6 text-white">
          <div className="text-xs font-bold uppercase tracking-[0.25em] text-amber-300">The auction</div>
          <p className="mt-2 font-heading text-xl font-bold">
            {auctionDate ? `Bidding opens ${auctionDate}` : 'Auction date coming soon'}
          </p>
          <p className="mt-1 text-sm text-white/65">Squads will appear on this page as soon as the hammer comes down on the last player.</p>
        </div>
      </div>
    );
  }

  const unsold = players.filter((p) => !p.teamId);
  return (
    <div className="space-y-10">
      <div>
        <h2 className={`${t.display} text-4xl text-white sm:text-5xl`}>Squads</h2>
        <p className="mt-1 text-sm text-white/65">Auction results — who went where, and for how many points.</p>
      </div>
      {teams.map((team) => {
        const squad = players.filter((p) => p.teamId === team.id).sort((a, b) => Number(b.isCaptain) - Number(a.isCaptain));
        const spent = squad.reduce((s, p) => s + (p.points ?? 0), 0);
        return (
          <section key={team.id} className="overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-charcoal/5">
            <div className="flex flex-wrap items-center gap-4 p-5 text-white" style={{ background: `linear-gradient(120deg, ${team.color}, #0b1530)` }}>
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-white/10 ring-2 ring-white/40">
                {team.ownerPhotoUrl || team.logoUrl ? (
                  <Image src={(team.logoUrl || team.ownerPhotoUrl)!} alt={team.name} fill sizes="64px" className="object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-2xl font-black">{team.name.slice(0, 1)}</div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-heading text-2xl font-black">{team.name}</h3>
                {team.ownerName && <p className="text-sm text-white/75">Owner: {team.ownerName}</p>}
              </div>
              <div className="text-right text-sm">
                <div className="font-heading text-2xl font-black">{squad.length}</div>
                <div className="text-white/70">players · {formatPoints(spent)} / {formatPoints(league.pointsPerTeam)} pts</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-3 lg:grid-cols-5">
              {squad.length ? squad.map((p) => <PlayerCard key={p.id} player={p} team={team} compact />)
                : <p className="col-span-full text-sm text-charcoal/55">No players yet.</p>}
            </div>
          </section>
        );
      })}
      {unsold.length > 0 && (
        <section>
          <h3 className="mb-3 font-heading text-xl font-bold text-white">Unsold ({unsold.length})</h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {unsold.map((p) => <PlayerCard key={p.id} player={p} compact />)}
          </div>
        </section>
      )}
    </div>
  );
}
