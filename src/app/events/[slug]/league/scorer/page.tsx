import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLeagueBySlug, getLeagueMatches } from '@/lib/league-server';
import { ScorerConsole } from './ScorerConsole';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Live scorer', robots: { index: false, follow: false } };

export default async function LeagueScorerPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const ctx = await getLeagueBySlug(slug);
  if (!ctx || !ctx.canScore) notFound();
  const matches = await getLeagueMatches(ctx.event.id);
  return <ScorerConsole slug={ctx.event.slug} initial={matches} />;
}
