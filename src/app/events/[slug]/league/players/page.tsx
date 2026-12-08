import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLeagueBySlug, getLeaguePlayers, getLeagueTeams } from '@/lib/league-server';
import { PlayersGrid } from '../_components/PlayersGrid';
import t from '@/components/cricket/theme.module.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const ctx = await getLeagueBySlug(slug);
  return { title: ctx ? `Players — ${ctx.league.name}` : 'League not found' };
}

export default async function LeaguePlayersPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const ctx = await getLeagueBySlug(slug);
  if (!ctx) notFound();
  const [players, teams] = await Promise.all([
    getLeaguePlayers(ctx.event.id, ctx.league.squadsPublished),
    getLeagueTeams(ctx.event.id),
  ]);
  return (
    <div>
      <div className="mb-6">
        <h2 className={`${t.display} text-4xl text-white sm:text-5xl`}>Player pool</h2>
        <p className="mt-1 text-sm text-white/65">
          {ctx.league.squadsPublished
            ? 'Auction is done — each card shows the team that bought the player.'
            : 'Every verified player goes under the hammer at the auction. Owners are watching.'}
        </p>
      </div>
      {players.length ? (
        <PlayersGrid players={players} teams={teams} />
      ) : (
        <p className="rounded-2xl bg-white p-8 text-center text-sm text-charcoal/60 shadow-card">
          No players yet — cards appear once registrations are verified.
        </p>
      )}
    </div>
  );
}
