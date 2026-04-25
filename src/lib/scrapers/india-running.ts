/**
 * IndiaRunning.com scraper
 *
 * Strategy:
 *   1. Discover event slugs from the public sitemap (XML).
 *   2. For each slug, fetch the SSR HTML and extract `__NEXT_DATA__` JSON —
 *      this contains the real event data. (The /api/events JSON endpoint
 *      returns anonymised "Event - N" placeholders for unauthenticated
 *      requests, so we cannot use it.)
 *   3. Emit a ScrapedEvent with `sourceLocalId = <slug>` so the reconciler
 *      can build a stable `indiarunning:<slug>` namespaced sourceId.
 *
 * Robots: indiarunning.com has no /robots.txt → crawling permitted by
 *         RFC 9309 §2.3.1.4 (handled by isAllowedByRobots).
 */

import {
    ScrapedEvent,
    fetchHtml,
    isAllowedByRobots,
    log,
    makeRateLimiter,
    parseDistanceKm,
    SCRAPER_UA,
} from './base';

// ─── Types from __NEXT_DATA__ ─────────────────────────────────────────────────

interface IRBuildEventInfo {
    id?:        number;
    slug?:      string;
    title:      string;
    bannerImageUrl?: string[];
    eventDate:  string;
    location?: {
        area?:    string;
        city?:    string;
        line1?:   string;
        state?:   string;
        country?: string;
        pinCode?: string;
    };
    categories?: Array<{
        title:     string;
        type?:     string;
        sportName?: string;
        startDate?: string;
        endDate?:   string;
        distance?: { distance: string; description?: string };
        price?:    { value: number; currency: string };
    }>;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ORIGIN          = 'https://indiarunning.com';
const SITEMAP_URLS    = [`${ORIGIN}/sitemap.xml`, `${ORIGIN}/sitemap`];
const EVENT_PATH_RE   = /\/events\/([a-zA-Z0-9_-]+)/g;
const RATE_LIMIT_MS   = 1500;
/** Hard cap to avoid runaway runs if sitemap explodes. Tune as needed. */
const MAX_EVENT_PAGES = 200;

// ─── Public entry ─────────────────────────────────────────────────────────────

export async function scrapeIndiaRunning(): Promise<ScrapedEvent[]> {
    log.info('IndiaRunning scraper starting', { origin: ORIGIN });

    if (!(await isAllowedByRobots(ORIGIN, '/events/'))) {
        log.warn('IndiaRunning: disallowed by robots.txt — aborting');
        return [];
    }

    const slugs = await discoverEventSlugs();
    if (slugs.length === 0) {
        log.warn('IndiaRunning: no event slugs discovered from sitemap');
        return [];
    }
    log.info('IndiaRunning: discovered slugs', { count: slugs.length });

    const throttle = makeRateLimiter(RATE_LIMIT_MS);
    const results: ScrapedEvent[] = [];
    const today = new Date(); today.setHours(0, 0, 0, 0);

    const capped = slugs.slice(0, MAX_EVENT_PAGES);
    for (const slug of capped) {
        await throttle();
        const info = await fetchEventInfo(slug);
        if (!info) continue;

        const startDate = new Date(info.eventDate);
        if (isNaN(startDate.getTime())) continue;
        if (startDate < today) continue;          // skip past events

        const ev = toScrapedEvent(slug, info);
        if (ev) results.push(ev);
    }

    log.info('IndiaRunning scraper complete', { eventsFound: results.length });
    return results;
}

// ─── Sitemap discovery ────────────────────────────────────────────────────────

async function discoverEventSlugs(): Promise<string[]> {
    const found = new Set<string>();
    for (const url of SITEMAP_URLS) {
        try {
            const res = await fetch(url, {
                headers: { 'User-Agent': SCRAPER_UA, Accept: 'application/xml,text/html,*/*' },
                signal:  AbortSignal.timeout(15_000),
            });
            log.req(url, res.status);
            if (!res.ok) continue;
            const text = await res.text();
            for (const m of text.matchAll(EVENT_PATH_RE)) {
                if (m[1]) found.add(m[1]);
            }
        } catch (err) {
            log.warn('IndiaRunning: sitemap fetch failed', { url, err: String(err) });
        }
    }
    return Array.from(found);
}

// ─── Per-event HTML scrape ────────────────────────────────────────────────────

async function fetchEventInfo(slug: string): Promise<IRBuildEventInfo | null> {
    const url = `${ORIGIN}/events/${slug}`;
    let html: string;
    try {
        html = await fetchHtml(url);
    } catch (err) {
        log.warn('IndiaRunning: event page fetch failed', { slug, err: String(err) });
        return null;
    }
    const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!match) {
        log.warn('IndiaRunning: __NEXT_DATA__ not found', { slug });
        return null;
    }
    let data: unknown;
    try {
        data = JSON.parse(match[1]);
    } catch (err) {
        log.warn('IndiaRunning: __NEXT_DATA__ JSON parse failed', { slug, err: String(err) });
        return null;
    }
    const info = (data as { props?: { pageProps?: { eventInfo?: IRBuildEventInfo } } })
                 ?.props?.pageProps?.eventInfo;
    if (!info?.title || !info?.eventDate) {
        log.warn('IndiaRunning: missing eventInfo in __NEXT_DATA__', { slug });
        return null;
    }
    return info;
}

// ─── Mapping ──────────────────────────────────────────────────────────────────

function toScrapedEvent(slug: string, info: IRBuildEventInfo): ScrapedEvent | null {
    const startDate = new Date(info.eventDate);
    const isoDate   = startDate.toISOString().substring(0, 10);
    const city      = info.location?.city?.trim() || 'India';
    const state     = info.location?.state?.trim();

    const firstCat   = info.categories?.[0];
    const sportType  = mapSport(firstCat?.sportName);
    const distanceKm = firstCat?.distance?.distance
        ? parseDistanceKm(firstCat.distance.distance) ?? undefined
        : undefined;

    const coverImage = info.bannerImageUrl?.[0];
    const url = `${ORIGIN}/events/${slug}`;

    return {
        name:            info.title.trim(),
        date:            isoDate,
        city,
        state,
        sportType,
        distanceKm,
        registrationUrl: url,
        scrapedFromUrl:  url,
        organizerName:   'IndiaRunning',
        coverImage:      coverImage || undefined,
        sourceLocalId:   slug,    // ← becomes "indiarunning:<slug>" via reconciler
    };
}

function mapSport(raw: string | undefined): ScrapedEvent['sportType'] {
    const s = (raw ?? '').toLowerCase();
    if (s.includes('cycling') || s.includes('cycle') || s.includes('bike')) return 'CYCLING';
    if (s.includes('triathlon') || s.includes('tri'))                        return 'TRIATHLON';
    if (s.includes('swim'))                                                   return 'SWIM';
    if (s.includes('trek') || s.includes('trail') || s.includes('hike'))     return 'TREK';
    if (s.includes('running') || s.includes('run') || s.includes('marathon')) return 'RUN';
    return 'RUN';   // safe default — IndiaRunning is overwhelmingly running events
}
