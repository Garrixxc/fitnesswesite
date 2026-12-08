import type { Metadata } from 'next';

// athletecult.com redirects to www — crawlers (WhatsApp especially) do best with the final URL.
const SITE = 'https://www.athletecult.com';

/** Open Graph / Twitter tags for a league event: the NPL share card instead of the site's default banner. */
export function leagueShareMetadata(opts: {
  slug: string;
  path: string; // page path, e.g. /events/x or /events/x/league
  name: string;
  season: number | null;
  dateLabel: string;
  venue: string;
  price?: number | null;
  promo?: { code: string; finalAmount: number } | null;
}): Pick<Metadata, 'openGraph' | 'twitter'> {
  const title = `${opts.name}${opts.season ? ` · Season ${opts.season}` : ''} — Register now`;
  const description = [
    'Box cricket auction league',
    opts.dateLabel,
    opts.venue,
    opts.promo
      ? `Early bird ₹${opts.promo.finalAmount} with code ${opts.promo.code}${opts.price ? ` (₹${opts.price} entry)` : ''}`
      : opts.price ? `₹${opts.price} entry` : null,
  ].filter(Boolean).join(' · ') + '. Register, get auctioned, play for the trophy.';
  const image = {
    url: `${SITE}/api/og/league/${opts.slug}?v=${opts.season ?? 1}c`,
    width: 1200,
    height: 630,
    type: 'image/jpeg',
    alt: `${opts.name}${opts.season ? ` Season ${opts.season}` : ''}`,
  };
  return {
    openGraph: { type: 'website', siteName: 'AthleteCult', locale: 'en_IN', title, description, url: `${SITE}${opts.path}`, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}
