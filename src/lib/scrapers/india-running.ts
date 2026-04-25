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
    parseDistanceKm,
    SCRAPER_UA,
    sleep,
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
/**
 * Concurrency tuning — politeness budget per host.
 *
 * Batches of CONCURRENT_FETCHES fire in parallel, then we sleep BATCH_DELAY_MS
 * before the next batch. Effective request rate from origin's POV:
 *   4 reqs / 500ms = 8 req/sec peak, ~3 req/sec sustained including parse.
 * Comparable to a single user actively browsing the site, well within
 * non-abusive territory and dramatically faster than strict 1.5s sequential.
 */
const CONCURRENT_FETCHES = 4;
const BATCH_DELAY_MS     = 500;
/**
 * Hard cap on event pages. Sized for the Vercel 5-min function limit:
 * 200 / 4 × 0.5s ≈ 25s scrape, leaves comfortable headroom for image
 * mirroring + the other 5 scrapers.
 */
const MAX_EVENT_PAGES = 200;
/**
 * Year token regex — catches `_2024_`, `-2025-`, `2026-`, `_2027` etc.
 * Anchored to non-alphanumeric boundaries so it doesn't false-match digits
 * embedded in other tokens.
 */
const YEAR_TOKEN_RE = /(?:^|[_-])(20\d{2})(?:[_-]|$)/g;

// ─── Public entry ─────────────────────────────────────────────────────────────

export async function scrapeIndiaRunning(): Promise<ScrapedEvent[]> {
    log.info('IndiaRunning scraper starting', { origin: ORIGIN });

    if (!(await isAllowedByRobots(ORIGIN, '/events/'))) {
        log.warn('IndiaRunning: disallowed by robots.txt — aborting');
        return [];
    }

    const allSlugs = await discoverEventSlugs();
    if (allSlugs.length === 0) {
        log.warn('IndiaRunning: no event slugs discovered from sitemap');
        return [];
    }

    // Slug-level pre-filter: drop slugs whose year token is in the past,
    // before we incur the cost of fetching each event page.
    const today       = new Date(); today.setHours(0, 0, 0, 0);
    const currentYear = today.getFullYear();
    const filtered    = allSlugs.filter(slug => isSlugPlausiblyFuture(slug, currentYear));

    log.info('IndiaRunning: slug filter', {
        total:    allSlugs.length,
        kept:     filtered.length,
        dropped:  allSlugs.length - filtered.length,
    });

    if (filtered.length > MAX_EVENT_PAGES) {
        log.warn('IndiaRunning: too many candidate slugs, capping', {
            candidates: filtered.length,
            cap:        MAX_EVENT_PAGES,
        });
    }

    const results: ScrapedEvent[] = [];
    const capped  = filtered.slice(0, MAX_EVENT_PAGES);

    // Parallel batched fetch — see CONCURRENT_FETCHES / BATCH_DELAY_MS comments.
    for (let i = 0; i < capped.length; i += CONCURRENT_FETCHES) {
        const batch = capped.slice(i, i + CONCURRENT_FETCHES);
        const infos = await Promise.all(batch.map(slug => fetchEventInfo(slug)));

        for (let j = 0; j < batch.length; j++) {
            const slug = batch[j];
            const info = infos[j];
            if (!info) continue;

            const startDate = new Date(info.eventDate);
            if (isNaN(startDate.getTime())) continue;
            if (startDate < today) continue;       // skip past events

            const ev = toScrapedEvent(slug, info);
            if (ev) results.push(ev);
        }

        if (i + CONCURRENT_FETCHES < capped.length) await sleep(BATCH_DELAY_MS);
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

/**
 * Cheap pre-filter for sitemap slugs.
 *
 * Many IndiaRunning slugs encode the event year, e.g.
 *   `7th_edition_gurugram_grand_half_marathon_2026_36780`
 *   `shimlamashobramarathon2026-43698`
 *   `chase10knoida2ndedition-24440`        ← no year token, kept
 *
 * Logic:
 *   - Find every 4-digit 20xx year token bordered by `_` or `-`.
 *   - If at least one of them is >= currentYear, keep (future or current).
 *   - If all of them are < currentYear, drop (event already happened).
 *   - If no year tokens at all, keep (can't tell from slug; fetch will decide).
 *
 * False positives are fine — the per-page eventDate check still filters them.
 * False negatives (dropping a future event) are the failure mode to avoid;
 * the regex is intentionally permissive.
 */
export function isSlugPlausiblyFuture(slug: string, currentYear: number): boolean {
    YEAR_TOKEN_RE.lastIndex = 0; // global regex needs reset between calls
    const years: number[] = [];
    let match: RegExpExecArray | null;
    while ((match = YEAR_TOKEN_RE.exec(slug)) !== null) {
        years.push(parseInt(match[1], 10));
    }
    if (years.length === 0) return true;          // no signal → keep
    return years.some(y => y >= currentYear);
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
