'use client';

import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import t from './theme.module.css';

function daysLeft(until: string, now: number) {
  return Math.max(0, Math.ceil((new Date(until).getTime() - now) / 86_400_000));
}

/** Gold "ticket" advertising the event's early bird coupon. "Use code" applies it in the registration form. */
export function EarlyBirdBanner({ code, price, finalAmount, validUntil, compact = false }: {
  code: string;
  price: number;
  finalAmount: number;
  validUntil: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);
  const off = price - finalAmount;
  const ends = new Date(validUntil).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
  const left = now === null ? null : daysLeft(validUntil, now);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked — the code is visible anyway */
    }
  };
  const use = () => {
    document.getElementById('register')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.dispatchEvent(new CustomEvent('apply-coupon', { detail: code }));
  };

  return (
    <div className={t.ticketGlow}>
      <div className={`${t.ticket} overflow-hidden rounded-2xl px-6 ${compact ? 'py-4' : 'py-5 sm:px-8 sm:py-6'}`}>
        <div className={t.ticketShine} />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={`${t.stamp} inline-block rounded-md border-2 border-[#0b1530] px-2 py-0.5 text-[11px] font-black uppercase tracking-[0.2em]`}>
                Early bird
              </span>
              {left !== null && (
                <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#0b1530]/70">
                  {left <= 1 ? 'Last day!' : `${left} days left`}
                </span>
              )}
            </div>
            <div className="mt-2 flex items-end gap-3">
              <span className={`${t.display} text-5xl leading-none sm:text-6xl`}>₹{off} off</span>
              <span className="pb-1 text-base font-bold">
                <span className="mr-1.5 text-[#0b1530]/55 line-through">₹{price}</span>₹{finalAmount}
              </span>
            </div>
            <p className="mt-1 text-sm font-semibold text-[#0b1530]/75">Register before {ends} and pay just ₹{finalAmount}.</p>
          </div>

          <div className="flex shrink-0 items-stretch gap-2">
            <button type="button" onClick={copy}
              className={`${t.codeBox} flex items-center gap-2 rounded-xl bg-white/45 px-4 py-2.5 font-mono text-lg font-black tracking-widest transition active:scale-95`}
              aria-label={`Copy code ${code}`}>
              {code}
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4 opacity-60" />}
            </button>
            <button type="button" onClick={use}
              className={`${t.wiggle} rounded-xl bg-[#0b1530] px-4 text-sm font-black uppercase tracking-wider text-[#f2c14e] transition hover:bg-[#13245a] active:scale-95`}>
              Use code
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const JERSEYS = [
  { name: 'YOUR NAME', num: '07' },
  { name: 'CAPTAIN', num: '18' },
  { name: 'FINISHER', num: '45' },
  { name: 'SPEEDSTER', num: '99' },
  { name: 'YOUR NAME', num: '10' },
];

/** Jersey that keeps re-printing itself with a new name and number. */
export function JerseyCycler({ color = '#1e3a8a' }: { color?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % JERSEYS.length), 1800);
    return () => clearInterval(id);
  }, []);
  const j = JERSEYS[i];
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden>
      <path d="M38 14 L22 20 L6 40 L20 52 L28 44 L28 108 L92 108 L92 44 L100 52 L114 40 L98 20 L82 14 Q60 30 38 14 Z"
        fill={color} stroke="#f2c14e" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M38 14 Q60 30 82 14" fill="none" stroke="#f2c14e" strokeWidth="4" />
      <path d="M28 62 L92 62" stroke="#f2c14e" strokeWidth="3" opacity="0.6" />
      <g key={i} className={t.jerseyText}>
        <text x="60" y="52" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff" letterSpacing="1.5"
          style={{ fontFamily: 'var(--font-anton), Impact, sans-serif' }}>{j.name}</text>
        <text x="60" y="96" textAnchor="middle" fontSize="34" fill="#fff"
          style={{ fontFamily: 'var(--font-anton), Impact, sans-serif' }}>{j.num}</text>
      </g>
    </svg>
  );
}
