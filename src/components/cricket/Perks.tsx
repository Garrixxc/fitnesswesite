import type { CSSProperties } from 'react';
import { Reveal } from './Motion';
import { JerseyCycler } from './Promo';
import t from './theme.module.css';

function Bottle() {
  return (
    <svg viewBox="0 0 80 110" className="h-full w-full" aria-hidden>
      <defs>
        <clipPath id="bottleClip">
          <path d="M30 8 h20 v12 q12 8 12 22 v54 q0 8 -8 8 h-28 q-8 0 -8 -8 v-54 q0 -14 12 -22 z" />
        </clipPath>
      </defs>
      <g clipPath="url(#bottleClip)">
        <rect x="0" y="0" width="80" height="110" fill="rgba(255,255,255,0.08)" />
        <path className={t.liquid} d="M-10 48 q12 -6 24 0 t24 0 t24 0 t24 0 v70 h-96 z" fill="#22d3ee" />
        <rect x="18" y="60" width="44" height="18" fill="#0b1530" opacity="0.85" />
        <text x="40" y="73" textAnchor="middle" fontSize="9" fontWeight="800" fill="#f2c14e" letterSpacing="1">NPL</text>
        {[24, 36, 50, 58].map((x, i) => (
          <circle key={x} className={t.bubble} cx={x} cy="100" r={i % 2 ? 2 : 3} fill="#e0fbff"
            style={{ animationDelay: `${i * 0.55}s` }} />
        ))}
      </g>
      <path d="M30 8 h20 v12 q12 8 12 22 v54 q0 8 -8 8 h-28 q-8 0 -8 -8 v-54 q0 -14 12 -22 z" fill="none" stroke="#e0fbff" strokeWidth="2.5" />
      <rect x="28" y="2" width="24" height="8" rx="2" fill="#f2c14e" />
    </svg>
  );
}

function Trophy() {
  const bits = [
    { x: 14, c: '#f2c14e', d: 0 }, { x: 30, c: '#ff6b6b', d: 0.7 }, { x: 52, c: '#7bd88f', d: 1.3 },
    { x: 66, c: '#ffffff', d: 0.4 }, { x: 80, c: '#22d3ee', d: 1.8 },
  ];
  return (
    <svg viewBox="0 0 96 110" className="h-full w-full overflow-visible" aria-hidden>
      {bits.map((b) => (
        <rect key={b.x} className={t.confetti} x={b.x} y="0" width="5" height="9" rx="1" fill={b.c}
          style={{ animationDelay: `${b.d}s`, transformBox: 'fill-box', transformOrigin: 'center' } as CSSProperties} />
      ))}
      <g className={t.trophyShine} style={{ transformBox: 'fill-box', transformOrigin: 'bottom center' } as CSSProperties}>
        <path d="M30 18 h36 v18 q0 22 -18 26 q-18 -4 -18 -26 z" fill="#f2c14e" />
        <path d="M30 24 h-10 q0 18 14 20" fill="none" stroke="#f2c14e" strokeWidth="5" strokeLinecap="round" />
        <path d="M66 24 h10 q0 18 -14 20" fill="none" stroke="#f2c14e" strokeWidth="5" strokeLinecap="round" />
        <rect x="44" y="60" width="8" height="16" fill="#d99a1e" />
        <rect x="32" y="76" width="32" height="10" rx="2" fill="#d99a1e" />
        <rect x="26" y="86" width="44" height="12" rx="3" fill="#13245a" stroke="#f2c14e" strokeWidth="2" />
        <path d="M40 24 q-4 10 0 22" stroke="#fff6d6" strokeWidth="4" strokeLinecap="round" opacity="0.8" fill="none" />
        <text x="48" y="45" textAnchor="middle" fontSize="13" fill="#0b1530" style={{ fontFamily: 'var(--font-anton), Impact, sans-serif' }}>1</text>
      </g>
    </svg>
  );
}

function Plate() {
  return (
    <div className="relative flex h-full w-full items-end justify-center">
      <div className="absolute left-1/2 top-1 flex -translate-x-1/2 gap-2" aria-hidden>
        {[0, 0.6, 1.2].map((d) => (
          <span key={d} className={`${t.steam} block h-6 w-1.5 rounded-full bg-white/70 blur-[1px]`} style={{ animationDelay: `${d}s` }} />
        ))}
      </div>
      <span className="text-6xl leading-none" role="img" aria-label="Food">🍛</span>
    </div>
  );
}

const PERKS = [
  {
    key: 'jersey',
    art: <JerseyCycler />,
    glow: '#3b82f6',
    title: 'Personalised jersey',
    hype: 'Your name. Your number. Printed on your back.',
    body: 'Walk out like a pro in a jersey made for you. Pick your size when you register.',
  },
  {
    key: 'awards',
    art: <Trophy />,
    glow: '#f2c14e',
    title: 'Awards in multiple categories',
    hype: 'It’s not just the champions who lift silverware.',
    body: 'Trophies for the winning team plus individual awards across multiple categories. Play your heart out and take one home.',
  },
  {
    key: 'food',
    art: <Plate />,
    glow: '#f97316',
    title: 'Food on auction day',
    hype: 'Eat well while the bids fly.',
    body: 'Food for every player on auction day. Grab a plate and watch the teams fight over you.',
  },
  {
    key: 'drinks',
    art: <Bottle />,
    glow: '#22d3ee',
    title: 'Sports drinks',
    hype: 'Ice-cold at every drinks break.',
    body: 'Stay sharp and hydrated through every over, every innings, every match.',
  },
];

/** "What you get" — hyped perks with small looping animations. */
export function Perks({ price, extra }: { price: number; extra?: { emoji: string; title: string; body: string }[] }) {
  return (
    <section className="mt-16">
      <Reveal>
        <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#f2c14e]">Your ₹{price} gets you</div>
        <h2 className={`${t.display} mt-1 text-4xl leading-[0.95] sm:text-6xl`}>
          Play like a <span className={t.shimmer}>pro</span>.<br className="sm:hidden" /> Treated like one.
        </h2>
      </Reveal>
      <div className="mt-7 grid gap-3 sm:grid-cols-2 sm:gap-4">
        {PERKS.map((p, i) => (
          <Reveal key={p.key} delay={(i % 2) * 0.1} from={i % 2 ? 'right' : 'left'}
            className={`${t.perk} ${t.card} rounded-3xl border border-white/10 p-5 sm:p-6`}>
            <span className={t.perkGlow} style={{ background: p.glow }} />
            <div className="relative flex items-center gap-4">
              <div className="h-24 w-24 shrink-0 sm:h-28 sm:w-28">{p.art}</div>
              <div className="min-w-0">
                <h3 className={`${t.display} text-2xl leading-tight sm:text-3xl`}>{p.title}</h3>
                <p className="mt-1 text-sm font-bold text-[#f2c14e]">{p.hype}</p>
              </div>
            </div>
            <p className="relative mt-3 text-sm leading-relaxed text-white/70">{p.body}</p>
          </Reveal>
        ))}
      </div>
      {extra?.length ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-2 sm:gap-4">
          {extra.map((x, i) => (
            <Reveal key={x.title} delay={i * 0.1} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <span className="text-3xl" aria-hidden>{x.emoji}</span>
              <span>
                <span className="block font-heading font-bold">{x.title}</span>
                <span className="block text-sm text-white/60">{x.body}</span>
              </span>
            </Reveal>
          ))}
        </div>
      ) : null}
    </section>
  );
}
