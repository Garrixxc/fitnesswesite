import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLeagueBySlug, getLeagueVideos } from '@/lib/league-server';
import { VIDEO_KIND_LABEL } from '@/lib/league';
import { VideoTile } from '../_components/VideoTile';
import t from '@/components/cricket/theme.module.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const ctx = await getLeagueBySlug(slug);
  return { title: ctx ? `Videos — ${ctx.league.name}` : 'League not found' };
}

const ORDER = ['LIVE', 'OWNER_REVEAL', 'INTERVIEW', 'HIGHLIGHT'] as const;
const HEADINGS: Record<string, string> = {
  LIVE: 'Live matches',
  OWNER_REVEAL: 'Owner reveals',
  INTERVIEW: 'Player interviews',
  HIGHLIGHT: 'Highlights',
};

export default async function LeagueVideosPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const ctx = await getLeagueBySlug(slug);
  if (!ctx) notFound();
  const videos = await getLeagueVideos(ctx.event.id);

  if (!videos.length) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-card">
        <p className="font-heading text-xl font-bold text-charcoal">Videos coming soon</p>
        <p className="mt-1 text-sm text-charcoal/60">Player interviews, owner reveals and live match streams will appear here.</p>
        {ctx.league.liveStreamUrl && (
          <a href={ctx.league.liveStreamUrl} target="_blank" rel="noopener noreferrer"
            className="mt-4 inline-flex rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white">
            ▶ Subscribe on YouTube
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {ORDER.map((kind) => {
        const list = videos.filter((v) => v.kind === kind);
        if (!list.length) return null;
        return (
          <section key={kind}>
            <h2 className={`${t.display} mb-4 text-3xl text-white sm:text-4xl`}>{HEADINGS[kind] ?? VIDEO_KIND_LABEL[kind]}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((v) => <VideoTile key={v.id} video={v} />)}
            </div>
          </section>
        );
      })}
    </div>
  );
}
