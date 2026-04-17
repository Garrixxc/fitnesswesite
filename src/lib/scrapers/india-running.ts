/**
 * IndiaRunning.com scraper
 *
 * Target:  https://indiarunning.com/api/events
 * Method:  JSON API (the site is a Next.js SPA — Cheerio HTML parsing of the
 *          /events page would find no event cards since content is rendered
 *          client-side; the JSON API is the correct public access point)
 *
 * Robots:  indiarunning.com has no /robots.txt file (returns 404). By
 *          convention (RFC 9309 §2.3.1.4) this means all paths are permitted.
 *          The isAllowedByRobots() check in base.ts handles this correctly.
 *
 * NOTE:    As of April 2026, the public API endpoint returns anonymised
 *          placeholder titles ("Event - 1", "Event - 2", …) for
 *          unauthenticated requests. The response schema is correct; the
 *          scraper filters out mock records and will process real events
 *          automatically when the API exposes them. Monitor:
 *          https://indiarunning.com/api/events?page=1&pageSize=10
 */

import {
    ScrapedEvent,
    fetchJson,
    isAllowedByRobots,
    log,
    makeRateLimiter,
    parseDistanceKm,
} from './base';

// ─── API response types ───────────────────────────────────────────────────────

interface IRCategory {
    category: string;   // "<5k" | "5k" | "10k" | "HM" | "M" | "U"
    status:   string;   // "available" | "unavailable"
}

interface IREvent {
    title:     string;
    tagInfo:   string;
    eventDate: { start: string; end?: string };
    regDate:   { type: 'open' | 'close'; date: string };
    categories: IRCategory[];
    price:     string;
    eventType: string;   // "ground" | "virtual" | "hybrid"
    sportsType: string;  // "running" | "cycling" | "other" …
    location:  string;
    slug?:     string;
    image?:    string;
    coverImage?: string;
    thumbnail?:  string;
    bannerImage?: string;
}

interface IRApiResponse {
    page:                 number;
    pageSize:             number;
    pageCount:            number;
    totalPublishedEvents: number;
    events:               IREvent[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ORIGIN   = 'https://indiarunning.com';
const API_PATH = '/api/events';
const API_BASE = `${ORIGIN}${API_PATH}`;
const PAGE_SIZE = 20;

// Pattern that identifies mock/placeholder event titles the API returns
// for unauthenticated requests.
const MOCK_TITLE_RE = /^Event\s*-\s*\d+$/i;

// ─── Scraper ─────────────────────────────────────────────────────────────────

export async function scrapeIndiaRunning(): Promise<ScrapedEvent[]> {
    log.info('IndiaRunning scraper starting', { origin: ORIGIN });

    // 1. Robots.txt check
    const allowed = await isAllowedByRobots(ORIGIN, API_PATH);
    if (!allowed) {
        log.warn('IndiaRunning: disallowed by robots.txt — aborting');
        return [];
    }

    const throttle = makeRateLimiter(2500);
    const results:  ScrapedEvent[] = [];
    const today     = new Date();
    today.setHours(0, 0, 0, 0);

    // 2. Paginate through all available pages
    let page = 1;
    let totalPages = 1;

    do {
        await throttle();
        const url = `${API_BASE}?page=${page}&pageSize=${PAGE_SIZE}`;

        let data: IRApiResponse;
        try {
            data = await fetchJson<IRApiResponse>(url);
        } catch (err) {
            log.error('IndiaRunning: fetch failed', { page, err: String(err) });
            break;
        }

        totalPages = data.pageCount ?? 1;
        log.info('IndiaRunning: page fetched', {
            page,
            totalPages,
            eventsInPage: data.events?.length ?? 0,
        });

        const events = data.events ?? [];

        // Detect if all events on this page are mock data
        const allMock = events.every(e => MOCK_TITLE_RE.test(e.title));
        if (allMock && events.length > 0) {
            log.warn(
                'IndiaRunning: API is returning anonymised/mock event titles. ' +
                'Real event data may require authentication. Skipping.',
                { page, sample: events[0]?.title },
            );
            break; // No point paginating — all pages will be mock
        }

        for (const ev of events) {
            // Skip mock records mixed in with real ones
            if (MOCK_TITLE_RE.test(ev.title)) {
                log.warn('IndiaRunning: skipping mock event', { title: ev.title });
                continue;
            }

            // Skip past events
            const startDate = new Date(ev.eventDate.start);
            if (isNaN(startDate.getTime()) || startDate < today) continue;

            // Derive primary distance from categories (first available)
            const firstCategory = ev.categories
                .filter(c => c.status === 'available')
                .map(c => c.category)[0];
            const distanceKm = firstCategory
                ? parseDistanceKm(firstCategory)
                : undefined;

            // Map sportsType → our Sport enum
            const sportType = mapSport(ev.sportsType);

            // Build registration URL
            const registrationUrl = ev.slug
                ? `${ORIGIN}/event/${ev.slug}`
                : `${ORIGIN}/events`;

            const coverImage = ev.bannerImage ?? ev.coverImage ?? ev.image ?? ev.thumbnail;

            results.push({
                name:            ev.title,
                date:            startDate.toISOString().substring(0, 10),
                city:            ev.location?.trim() || 'India',
                sportType,
                distanceKm,
                registrationUrl,
                scrapedFromUrl:  url,
                organizerName:   'IndiaRunning',
                coverImage:      coverImage || undefined,
            });
        }

        page++;
    } while (page <= totalPages);

    log.info('IndiaRunning scraper complete', { eventsFound: results.length });
    return results;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function mapSport(raw: string): ScrapedEvent['sportType'] {
    const s = (raw ?? '').toLowerCase();
    if (s.includes('cycling') || s.includes('cycle') || s.includes('bike')) return 'CYCLING';
    if (s.includes('triathlon') || s.includes('tri'))                        return 'TRIATHLON';
    if (s.includes('swim'))                                                   return 'SWIM';
    if (s.includes('trek') || s.includes('trail') || s.includes('hike'))     return 'TREK';
    if (s.includes('running') || s.includes('run') || s.includes('marathon')) return 'RUN';
    return 'OTHER';
}
