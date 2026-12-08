'use client';

import { useState } from 'react';
import Image from 'next/image';
import s from './CricketHero.module.css';

// Smoke burst on impact: direction (tx, ty) and final size per puff.
const PUFFS: { tx: string; ty: string; s: number; d: number; extra?: boolean }[] = [
  { tx: '-130%', ty: '-10%', s: 2.4, d: 0.5 },
  { tx: '130%', ty: '-12%', s: 2.4, d: 0.5 },
  { tx: '-80%', ty: '-55%', s: 2, d: 0.55 },
  { tx: '85%', ty: '-50%', s: 2, d: 0.55 },
  { tx: '-190%', ty: '20%', s: 2.8, d: 0.6, extra: true },
  { tx: '195%', ty: '18%', s: 2.8, d: 0.6, extra: true },
  { tx: '0%', ty: '-70%', s: 1.8, d: 0.58, extra: true },
  { tx: '-40%', ty: '30%', s: 2.2, d: 0.52 },
  { tx: '45%', ty: '28%', s: 2.2, d: 0.52 },
];

interface Props {
  logoUrl: string | null;
  name: string;
  season?: number | null;
  compact?: boolean;
}

/** Animated intro for cricket league events. Tap the logo to replay. */
export function CricketHero({ logoUrl, name, season, compact }: Props) {
  const [run, setRun] = useState(0);

  return (
    <div className={`${s.stage} ${compact ? s.compact : ''}`} role="img" aria-label={`${name}${season ? ` — Season ${season}` : ''}`}>
      <div className={`${s.beam} ${s.beamL}`} />
      <div className={`${s.beam} ${s.beamR}`} />
      <div className={s.grass} />
      <div className={s.haze} style={{ left: '-10%' }} />
      <div className={s.haze} style={{ right: '-10%', animationDelay: '2.4s' }} />

      {/* key → remount replays every animation inside */}
      <div key={run} className={s.shake}>
        <div className={s.logoWrap}>
          <div className={s.ring} />
          {PUFFS.map((p, i) => (
            <span key={i} className={`${s.puff} ${p.extra ? s.puffExtra : ''}`}
              style={{ ['--tx' as any]: p.tx, ['--ty' as any]: p.ty, ['--s' as any]: p.s, ['--d' as any]: `${p.d}s` }} />
          ))}
          <div className={s.float}>
            <button type="button" className={s.logoBtn} onClick={() => setRun((n) => n + 1)} aria-label="Replay intro">
              {logoUrl ? (
                <span className={s.logoCard}>
                  <Image src={logoUrl} alt="" fill priority sizes="(max-width: 640px) 46vw, 250px" className="object-contain" />
                </span>
              ) : (
                <span className="flex h-full w-full items-center justify-center rounded-full bg-amber-400 text-center text-lg font-black uppercase text-[#0b1530]">{name}</span>
              )}
            </button>
          </div>
        </div>

        {season ? (
          <div className={s.season}>
            <span className={s.seasonLabel}>Season</span>
            <span className={s.seasonNum}>{season}</span>
          </div>
        ) : null}
      </div>

      <Stumps className={s.stumps} />
      <div className={s.walker} aria-hidden>
        <Batsman />
      </div>
    </div>
  );
}

function Stumps({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 30 56" className={className} aria-hidden>
      <rect x="2" y="6" width="5" height="50" rx="2" fill="#f2c14e" />
      <rect x="12.5" y="6" width="5" height="50" rx="2" fill="#f2c14e" />
      <rect x="23" y="6" width="5" height="50" rx="2" fill="#f2c14e" />
      <rect x="1" y="2" width="13" height="3.5" rx="1.75" fill="#ffe7a3" />
      <rect x="16" y="2" width="13" height="3.5" rx="1.75" fill="#ffe7a3" />
    </svg>
  );
}

/** Original batsman figure: whites, navy helmet, pads, bat resting on the shoulder. Walks right. */
function Batsman() {
  return (
    <svg viewBox="0 0 64 100" className={`block w-full ${s.bob}`}>
      {/* back leg */}
      <g className={s.legB}>
        <rect x="27" y="56" width="9" height="34" rx="4" fill="#d9dbe3" />
        <rect x="26.5" y="64" width="10" height="22" rx="3" fill="#eef0f5" stroke="#c5c9d4" strokeWidth="1" />
        <rect x="25" y="88" width="14" height="6" rx="3" fill="#1b2a4a" />
      </g>
      {/* bat on shoulder (behind arm) */}
      <g transform="rotate(-38 40 40)">
        <rect x="38" y="8" width="4" height="12" rx="2" fill="#1b2a4a" />
        <rect x="36" y="19" width="8" height="30" rx="3" fill="#e0b56b" />
        <rect x="36" y="19" width="2.5" height="30" rx="1.2" fill="#c9974a" />
      </g>
      {/* torso */}
      <rect x="22" y="30" width="20" height="30" rx="8" fill="#f7f8fb" />
      <rect x="22" y="40" width="20" height="4" fill="#1f8a3b" />
      {/* front leg */}
      <g className={s.legA}>
        <rect x="29" y="56" width="9" height="34" rx="4" fill="#f7f8fb" />
        <rect x="28.5" y="64" width="10" height="22" rx="3" fill="#ffffff" stroke="#c5c9d4" strokeWidth="1" />
        <line x1="31" y1="68" x2="31" y2="84" stroke="#d3d7e0" strokeWidth="1" />
        <line x1="36" y1="68" x2="36" y2="84" stroke="#d3d7e0" strokeWidth="1" />
        <rect x="27" y="88" width="15" height="6" rx="3" fill="#0b1530" />
      </g>
      {/* arm holding the bat handle */}
      <g className={s.arm}>
        <rect x="34" y="33" width="7" height="18" rx="3.5" fill="#f7f8fb" />
        <circle cx="37.5" cy="51" r="4" fill="#f2c14e" />
      </g>
      {/* head + helmet */}
      <circle cx="33" cy="20" r="9" fill="#c98b5a" />
      <path d="M23.5 19 a9.5 9.5 0 0 1 19 0 h2.5 v3 h-21.5z" fill="#13245a" />
      <rect x="40" y="19" width="6" height="9" rx="1.5" fill="none" stroke="#8a93a8" strokeWidth="1.4" />
      <line x1="40" y1="23" x2="46" y2="23" stroke="#8a93a8" strokeWidth="1.2" />
      <rect x="27" y="11" width="10" height="2" rx="1" fill="#f2c14e" />
    </svg>
  );
}
