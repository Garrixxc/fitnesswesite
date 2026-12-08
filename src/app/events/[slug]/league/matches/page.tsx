import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLeagueBySlug, getLeagueMatches, getLeagueTeams } from '@/lib/league-server';
import { pointsTable } from '@/lib/league';
import { LiveMatches } from '../_components/LiveMatches';
import t from '@/components/cricket/theme.module.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const ctx = await getLeagueBySlug(slug);
  return { title: ctx ? `Matches & Live Scores — ${ctx.league.name}` : 'League not found' };
}

export default async function LeagueMatchesPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const ctx = await getLeagueBySlug(slug);
  if (!ctx) notFound();
  const [matches, teams] = await Promise.all([getLeagueMatches(ctx.event.id), getLeagueTeams(ctx.event.id)]);
  const revealed = teams.filter((t) => t.revealed);
  const table = pointsTable(revealed.map((t) => t.id), matches);
  const teamById = new Map(teams.map((t) => [t.id, t]));
  const showTable = matches.some((m) => m.stage === 'LEAGUE') && revealed.length > 1;

  return (
    <div className="space-y-10">
      <section>
        <h2 className={`${t.display} mb-1 text-4xl text-white sm:text-5xl`}>Matches</h2>
        <p className="mb-5 text-sm text-white/65">Scores update automatically while a match is live.</p>
        <LiveMatches slug={ctx.event.slug} initial={matches} emptyText="Fixtures will be announced after the auction." />
      </section>

      {showTable && (
        <section>
          <h2 className={`${t.display} mb-4 text-3xl text-white`}>Points table</h2>
          <div className="overflow-x-auto rounded-2xl bg-white shadow-card ring-1 ring-charcoal/5">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b border-charcoal/5 text-left text-[11px] font-bold uppercase tracking-wider text-charcoal/50">
                  <th className="px-4 py-3">Team</th>
                  {['P', 'W', 'L', 'T/NR', 'NRR', 'Pts'].map((h) => <th key={h} className="px-3 py-3 text-right">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {table.map((r, i) => {
                  const t = teamById.get(r.teamId)!;
                  return (
                    <tr key={r.teamId} className="border-b border-charcoal/5 last:border-0">
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-2 font-semibold text-charcoal">
                          <span className="w-4 text-charcoal/40">{i + 1}</span>
                          <span className="h-3 w-3 rounded-full" style={{ background: t.color }} />
                          {t.name}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums">{r.played}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{r.won}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{r.lost}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{r.tied + r.noResult}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{r.nrr > 0 ? '+' : ''}{r.nrr.toFixed(3)}</td>
                      <td className="px-3 py-3 text-right font-black tabular-nums">{r.points}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
