'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import t from './theme.module.css';

/** Calls back once when the element first scrolls into view. */
function useInView<T extends Element>(threshold = 0.18) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === 'undefined') { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold, rootMargin: '0px 0px -6% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen] as const;
}

/** Slides/fades its children in the first time they scroll into view. */
export function Reveal({ children, from = 'up', delay = 0, className = '', as: Tag = 'div' }: {
  children: ReactNode;
  from?: 'up' | 'left' | 'right' | 'zoom';
  delay?: number;
  className?: string;
  as?: 'div' | 'section' | 'li' | 'article';
}) {
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <Tag
      ref={ref as any}
      className={`${t.reveal} ${t[from]} ${seen ? t.shown : ''} ${className}`}
      style={{ '--rd': `${delay}s` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

/**
 * Scroll progress as a red ball rolling along a gold crease at the top of the screen.
 * Also publishes scrollY as --sy on <html> for the backdrop's parallax props.
 */
export function ScrollBall() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const root = document.documentElement;
    const update = () => {
      frame = 0;
      const max = root.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      ref.current?.style.setProperty('--p', p.toFixed(4));
      root.style.setProperty('--sy', String(Math.round(window.scrollY)));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
      root.style.removeProperty('--sy');
    };
  }, []);
  return (
    <div ref={ref} className={t.track} aria-hidden>
      <div className={t.trackFill} />
      <div className={t.trackBall} />
    </div>
  );
}

function split(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

/** Stadium scoreboard counting down to match day. */
export function Countdown({ to, label = 'Match day in' }: { to: string; label?: string }) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = now === null ? null : split(target - now);
  const done = now !== null && target <= now;
  const cells: [string, number | undefined][] = [
    ['Days', left?.d], ['Hrs', left?.h], ['Min', left?.m], ['Sec', left?.s],
  ];
  return (
    <div className={`${t.board} rounded-2xl p-4 sm:p-5`}>
      <div className="mb-3 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.25em] text-white/55">
        <span>{done ? 'It’s match day' : label}</span>
        <span className="flex items-center gap-1.5 text-[#f2c14e]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#f2c14e]" /> NPL
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {cells.map(([k, v]) => (
          <div key={k} className="rounded-xl bg-black/50 px-1 py-2 text-center ring-1 ring-white/5">
            <div key={v ?? 'x'} className={`${t.led} ${k === 'Sec' ? t.tick : ''} text-3xl leading-none sm:text-5xl`}>
              {v === undefined ? '--' : String(v).padStart(2, '0')}
            </div>
            <div className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">{k}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** A ball bowled in from the right when it scrolls into view (used for the six steps of "the over"). */
export function BowledBall({ n, delay = 0 }: { n: number; delay?: number }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.4);
  return (
    <div
      ref={ref}
      className={`${t.ball} ${t.bowl} ${seen ? t.bowled : ''} flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-black text-white sm:h-12 sm:w-12`}
      style={{ '--rd': `${delay}s` } as CSSProperties}
    >
      <span className="relative z-10 text-base">{n}</span>
    </div>
  );
}

const SPARKS = [
  { sx: '-46px', sy: '-30px', c: '#f2c14e' }, { sx: '40px', sy: '-38px', c: '#ffffff' },
  { sx: '-30px', sy: '28px', c: '#ff6b6b' }, { sx: '52px', sy: '16px', c: '#f2c14e' },
  { sx: '0px', sy: '-52px', c: '#7bd88f' }, { sx: '-58px', sy: '2px', c: '#ffffff' },
];

/** Bat swings, ball sails away, "SIX!" pops — plays once when scrolled into view. Tap to replay. */
export function SixHit({ caption }: { caption?: string }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.5);
  const [run, setRun] = useState(0);
  const [w, setW] = useState(300);
  useEffect(() => {
    const el = ref.current;
    if (el) setW(el.clientWidth);
  }, [ref]);
  return (
    <div
      ref={ref}
      onClick={() => setRun((r) => r + 1)}
      className="cursor-pointer select-none"
      style={{ '--w': `${w}px` } as CSSProperties}
      aria-hidden
    >
      <div key={run} className={`${t.sixStage} ${seen ? t.hit : ''}`}>
        <svg viewBox="0 0 22 92" className={t.sixBat}>
          <rect x="8" y="0" width="6" height="26" rx="3" fill="#1b2a4a" />
          <rect x="2" y="24" width="18" height="66" rx="5" fill="#e0b56b" />
          <rect x="2" y="24" width="5" height="66" rx="2.5" fill="#c9974a" />
        </svg>
        <div className={`${t.sixBall} ${t.ball}`} />
        <div className={t.sixWord}>
          <div className={`${t.display} ${t.shimmer} text-6xl leading-none sm:text-7xl`}>SIX!</div>
          {SPARKS.map((p, i) => (
            <span key={i} className={t.spark}
              style={{ left: '50%', top: '50%', background: p.c, '--sx': p.sx, '--sy2': p.sy } as CSSProperties} />
          ))}
        </div>
        {caption && (
          <div className="absolute bottom-0 right-[6%] text-xs font-semibold uppercase tracking-[0.2em] text-white/50">{caption}</div>
        )}
      </div>
    </div>
  );
}
