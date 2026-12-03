'use client';

import { useState } from 'react';
import { youtubeEmbedUrl, youtubeThumb, VIDEO_KIND_LABEL } from '@/lib/league';
import type { LeagueVideoView } from '@/lib/league-server';

/** Click-to-play YouTube tile: shows the thumbnail until tapped, so pages stay fast. */
export function VideoTile({ video }: { video: Pick<LeagueVideoView, 'id' | 'kind' | 'title' | 'youtubeId'> & { registration?: LeagueVideoView['registration'] } }) {
  const [playing, setPlaying] = useState(false);
  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-charcoal/5">
      <div className="relative aspect-video bg-charcoal">
        {playing ? (
          <iframe
            src={`${youtubeEmbedUrl(video.youtubeId)}&autoplay=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0" aria-label={`Play ${video.title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={youtubeThumb(video.youtubeId)} alt="" className="h-full w-full object-cover opacity-90 transition group-hover:opacity-100" loading="lazy" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-xl text-white shadow-lg transition group-hover:scale-110">▶</span>
            </span>
            {video.kind === 'LIVE' && (
              <span className="absolute left-3 top-3 rounded bg-red-600 px-2 py-0.5 text-[11px] font-black uppercase text-white">Live</span>
            )}
          </button>
        )}
      </div>
      <div className="p-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-charcoal/45">{VIDEO_KIND_LABEL[video.kind] ?? video.kind}</div>
        <h3 className="mt-0.5 line-clamp-2 font-heading text-base font-bold text-charcoal">{video.title}</h3>
        {video.registration && <p className="mt-0.5 text-xs text-charcoal/55">Featuring {video.registration.name}</p>}
      </div>
    </article>
  );
}
