import t from './theme.module.css';

/** Fixed navy stadium behind the whole page: floodlights, faint outfield stripes, drifting props. */
export function StadiumBackdrop() {
  return (
    <div className={t.backdrop} aria-hidden>
      <div className={t.mow} />
      <div className={`${t.flood} ${t.floodL}`} />
      <div className={`${t.flood} ${t.floodR}`} />
      <svg viewBox="0 0 30 56" className={`${t.prop} ${t.propA}`}><Stumps /></svg>
      <svg viewBox="0 0 20 20" className={`${t.prop} ${t.propB}`}><circle cx="10" cy="10" r="9" fill="#fff" /></svg>
      <svg viewBox="0 0 20 20" className={`${t.prop} ${t.propC}`}><circle cx="10" cy="10" r="9" fill="#fff" /></svg>
      <svg viewBox="0 0 20 20" className={`${t.prop} ${t.propD}`}><circle cx="10" cy="10" r="9" fill="#f2c14e" /></svg>
    </div>
  );
}

function Stumps() {
  return (
    <g fill="#fff">
      <rect x="2" y="6" width="5" height="50" rx="2" />
      <rect x="12.5" y="6" width="5" height="50" rx="2" />
      <rect x="23" y="6" width="5" height="50" rx="2" />
      <rect x="1" y="2" width="13" height="3.5" rx="1.75" />
      <rect x="16" y="2" width="13" height="3.5" rx="1.75" />
    </g>
  );
}

/** Stadium LED board strip that scrolls forever. */
export function LedTicker({ items }: { items: string[] }) {
  const row = items.map((it, i) => (
    <span key={i} className="flex items-center">
      <span className="px-5">{it}</span>
      <span className="text-[#f2c14e]">●</span>
    </span>
  ));
  return (
    <div className={`${t.ticker} border-y border-[#f2c14e]/25 bg-[#050b1c]/80 py-3`} aria-label={items.join(', ')}>
      <div className={`${t.tickerRow} ${t.display} text-lg tracking-[0.12em] text-white/90 sm:text-xl`} aria-hidden>
        {row}
        {row}
      </div>
    </div>
  );
}

/** Grass strip to end a cricket page: stumps at each end and a ball rolling between them. */
export function PitchEnd() {
  const stumps = (
    <g fill="#f2c14e">
      <rect x="0" y="4" width="4" height="30" rx="1.5" />
      <rect x="6" y="4" width="4" height="30" rx="1.5" />
      <rect x="12" y="4" width="4" height="30" rx="1.5" />
      <rect x="0" y="0" width="16" height="3" rx="1.5" fill="#ffe7a3" />
    </g>
  );
  return (
    <div className={t.pitchEnd} aria-hidden>
      <svg viewBox="0 0 16 34" className={t.endStumps} style={{ left: 18 }}>{stumps}</svg>
      <div className={`${t.rollBall} ${t.ball}`} />
      <svg viewBox="0 0 16 34" className={t.endStumps} style={{ right: 18 }}>{stumps}</svg>
    </div>
  );
}
