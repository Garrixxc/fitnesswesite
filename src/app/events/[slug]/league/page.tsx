import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import {
  getLeagueBySlug, getLeaguePlayers, getLeagueTeams, getLeagueMatches, getLeagueVideos,
} from '@/lib/league-server';
import { PlayerCard } from './_components/PlayerCard';
import { OwnerCard } from './_components/OwnerCard';
import { LiveMatches } from './_components/LiveMatches';
import { VideoTile } from './_components/VideoTile';
import { Reveal } from '@/components/cricket/Motion';
import t from '@/components/cricket/theme.module.css';
import { formatPoints } from '@/lib/league';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const ctx = await getLeagueBySlug(slug);
  if (!ctx) return { title: 'League not found' };
  return {
    title: `${ctx.league.name} — Players, Owners & Live Scores`,
    description: ctx.league.tagline ?? `Player pool, team owners, auction results and live scores for ${ctx.league.name}.`,
    robots: ctx.event.status === 'PUBLISHED' ? undefined : { index: false, follow: false },
  };
}

function SectionHead({ title, href, cta }: { title: string; href?: string; cta?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <h2 className={`${t.display} text-3xl text-white sm:text-4xl`}>{title}</h2>
      {href && (
        <Link href={href} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#f2c14e] hover:text-[#ffd76e]">
          {cta} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export default async function LeagueOverviewPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const ctx = await getLeagueBySlug(slug);
  if (!ctx) notFound();
  const { event, league, isAdmin } = ctx;
  const base = `/events/${event.slug}/league`;

  const [players, teams, matches, videos] = await Promise.all([
    getLeaguePlayers(event.id, league.squadsPublished),
    getLeagueTeams(event.id),
    getLeagueMatches(event.id),
    getLeagueVideos(event.id),
  ]);
  const teamById = new Map(teams.map((t) => [t.id, t]));
  const ownerSlots = Math.max(league.teamCount, teams.length);
  const hasLive = matches.some((m) => m.status === 'LIVE' || m.status === 'INNINGS_BREAK');
  const upcoming = matches.filter((m) => m.status === 'SCHEDULED').slice(0, 2);
  const auctionDate = league.auctionAt?.toLocaleString('en-IN', {
    day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata',
  });

  const stats = [
    { label: 'Players registered', value: players.length },
    { label: 'Team owners', value: ownerSlots },
    { label: 'Purse per team', value: formatPoints(league.pointsPerTeam) },
    { label: 'Matches', value: matches.length || '—' },
  ];

  return (
    <div className="space-y-12">
      {hasLive && (
        <section>
          <SectionHead title="🔴 Live now" href={`${base}/matches`} cta="All matches" />
          <LiveMatches slug={event.slug} initial={matches} filter="live" />
        </section>
      )}

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className={`${t.card} rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm`}>
            <div className={`${t.display} ${i === 2 ? t.shimmer : 'text-white'} text-4xl leading-none`}>{s.value}</div>
            <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/55">{s.label}</div>
          </Reveal>
        ))}
      </section>

      <Reveal as="section">
        <SectionHead title="Team owners" href={`${base}/teams`} cta={league.squadsPublished ? 'See squads' : 'All owners'} />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: ownerSlots }, (_, i) => <OwnerCard key={i} team={teams[i] ?? null} index={i} />)}
        </div>
        {auctionDate && !league.squadsPublished && (
          <p className="mt-4 text-sm text-white/65">
            🔨 Player auction: <strong className="text-white">{auctionDate}</strong>. Owners bid with {formatPoints(league.pointsPerTeam)} points each.
          </p>
        )}
      </Reveal>

      <Reveal as="section">
        <SectionHead title="Player pool" href={`${base}/players`} cta={`All ${players.length} players`} />
        {players.length ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {players.slice(0, 10).map((p) => (
              <PlayerCard key={p.id} player={p} team={p.teamId ? teamById.get(p.teamId) : null} compact />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-charcoal/10 bg-white p-8 text-center">
            <p className="font-heading text-lg font-bold text-charcoal">Be the first player in the pool</p>
            <p className="mt-1 text-sm text-charcoal/60">Players appear here once their registration payment is verified.</p>
            <Link href={`/events/${event.slug}#register`} className="mt-4 inline-flex rounded-full bg-charcoal px-5 py-2.5 text-sm font-bold text-white">
              Register now
            </Link>
          </div>
        )}
      </Reveal>

      {upcoming.length > 0 && (
        <section>
          <SectionHead title="Up next" href={`${base}/matches`} cta="Fixtures & table" />
          <LiveMatches slug={event.slug} initial={upcoming} />
        </section>
      )}

      {videos.length > 0 && (
        <section>
          <SectionHead title="Videos" href={`${base}/videos`} cta="All videos" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {videos.slice(0, 3).map((v) => <VideoTile key={v.id} video={v} />)}
          </div>
        </section>
      )}

      {isAdmin && players.length === 0 && (
        <p className="text-xs text-white/45">
          Admin note: only registrations with a verified payment (status CONFIRMED) show up as player cards.
        </p>
      )}
    </div>
  );
}
