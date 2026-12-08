import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, MapPin } from 'lucide-react';
import { getLeagueBySlug } from '@/lib/league-server';
import { LeagueNav } from './_components/LeagueNav';
import type { Metadata } from 'next';
import { CricketHero } from '@/components/cricket/CricketHero';
import { leagueShareMetadata } from '@/lib/league-share';
import { StadiumBackdrop, PitchEnd } from '@/components/cricket/Stadium';
import { ScrollBall } from '@/components/cricket/Motion';
import { anton } from '@/components/cricket/font';
import t from '@/components/cricket/theme.module.css';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const ctx = await getLeagueBySlug(slug);
  if (!ctx) return {};
  const { event, league } = ctx;
  return leagueShareMetadata({
    slug,
    path: `/events/${slug}/league`,
    name: league.name,
    season: league.season,
    dateLabel: event.startDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }),
    venue: (event.venue || event.location || event.city || '').split(',').slice(0, 2).join(',').trim(),
  });
}

export default async function LeagueLayout(props: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const ctx = await getLeagueBySlug(slug);
  if (!ctx) notFound();
  const { event, league, canScore, isAdmin } = ctx;
  const base = `/events/${event.slug}/league`;
  const date = event.startDate.toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata',
  });

  return (
    <div className={`${anton.variable} relative isolate min-h-screen overflow-x-clip text-white`}>
      <StadiumBackdrop />
      <ScrollBall />
      <header className="relative overflow-hidden text-white">
        <div className="pointer-events-none absolute inset-0 opacity-30 [background:radial-gradient(60%_80%_at_85%_10%,#1e3a8a_0%,transparent_60%),radial-gradient(40%_60%_at_10%_100%,#b45309_0%,transparent_60%)]" />
        <CricketHero compact logoUrl={event.coverImage} name={league.name} season={league.season} />
        <div className="relative mx-auto max-w-6xl px-4 pb-8 pt-6 sm:px-6 sm:pt-8">
          {event.status !== 'PUBLISHED' && (
            <div className="mb-4 inline-flex rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-400/30">
              Draft — only admins can see this
            </div>
          )}
          <div className="text-xs font-bold uppercase tracking-[0.3em] text-amber-300">Auction League{league.season ? ` · Season ${league.season}` : ''}</div>
          <h1 className={`${t.display} mt-2 text-[2.6rem] leading-[0.95] sm:text-6xl`}>{league.name}</h1>
          {league.tagline && <p className="mt-3 max-w-2xl text-base text-white/70 sm:text-lg">{league.tagline}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/75">
            <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />{date}</span>
            <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{event.venue || event.location}</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/events/${event.slug}#register`}
              className="rounded-full bg-amber-400 px-5 py-2.5 text-sm font-bold text-charcoal transition hover:bg-amber-300">
              Register as a player
            </Link>
            {league.liveStreamUrl && (
              <a href={league.liveStreamUrl} target="_blank" rel="noopener noreferrer"
                className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-bold text-white ring-1 ring-white/20 transition hover:bg-white/20">
                ▶ YouTube live
              </a>
            )}
            {isAdmin && (
              <Link href={`/admin/league/${event.id}`}
                className="rounded-full px-5 py-2.5 text-sm font-bold text-white/70 ring-1 ring-white/15 transition hover:text-white">
                Manage league
              </Link>
            )}
          </div>
        </div>
      </header>
      <LeagueNav base={base} showScorer={canScore} />
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10">{props.children}</main>
      <PitchEnd />
    </div>
  );
}
