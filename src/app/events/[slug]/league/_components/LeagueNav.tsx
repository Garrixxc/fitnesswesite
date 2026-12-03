'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '', label: 'Overview' },
  { href: '/players', label: 'Players' },
  { href: '/teams', label: 'Owners & Teams' },
  { href: '/matches', label: 'Matches' },
  { href: '/videos', label: 'Videos' },
];

export function LeagueNav({ base, showScorer }: { base: string; showScorer: boolean }) {
  const pathname = usePathname();
  const tabs = showScorer ? [...TABS, { href: '/scorer', label: 'Scorer' }] : TABS;
  return (
    <nav className="sticky top-0 z-30 border-b border-white/10 bg-[#0b1530]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6 [scrollbar-width:none]">
        {tabs.map((t) => {
          const href = base + t.href;
          const active = t.href === '' ? pathname === base : pathname.startsWith(href);
          return (
            <Link
              key={t.href}
              href={href}
              className={`whitespace-nowrap border-b-2 px-3 py-3.5 text-sm font-semibold transition-colors ${
                active ? 'border-amber-400 text-white' : 'border-transparent text-white/60 hover:text-white'
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
