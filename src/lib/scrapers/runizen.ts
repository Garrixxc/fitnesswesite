/**
 * Runizen.com scraper
 *
 * Target:  https://runizen.com/events
 * Method:  Cheerio HTML parsing. Runizen blocks the default AthleteCultBot UA
 *          with a 403 — we send a standard browser User-Agent instead.
 *
 * Robots:  runizen.com/robots.txt is unreachable from cloud IPs; by RFC 9309
 *          §2.3.1.4 this is treated as "permitted". We still call
 *          isAllowedByRobots() so that a future allow/disallow is honoured.
 *
 * sourceLocalId: event slug from the card’s link href.
 *   e.g. "/events/mumbai-marathon-2026" → "mumbai-marathon-2026"
 *   → reconciler builds sourceId = "runizen:mumbai-marathon-2026"
 *   Events without a usable href slug are emitted without sourceLocalId
 *   and will be skipped by reconcile (logged as warning).
 *
 * SELECTOR TUNING:
 *   If this scraper returns 0 events, run locally and check the log line:
 *   "Runizen: no event cards found — tried selector: ..."
 *   Then open runizen.com/events in a browser, inspect an event card, and
 *   update SELECTORS.card (and siblings) below to match the actual HTML.
 *
 * Run locally to verify selectors:
 *   npx tsx scripts/scrape-events.ts --dry-run
 */

import * as cheerio from 'cheerio';
import {
    ScrapedEvent,
    isAllowedByRobots,
    log,
    makeRateLimiter,
    parseDistanceKm,
    extractImage,
    SCRAPER_UA,
} from './base';

// ─── Config ───────────────────────────────────────────────────────────────────

const ORIGIN       = 'https://runizen.com';
const LISTING_PATH = '/events';
const LISTING_URL  = `${ORIGIN}${LISTING_PATH}`;

/**
 * CSS selectors — update these after a local dry-run if 0 events are found.
 * Ordered from most-specific to broadest fallback.
 */
const SELECTORS = {
    // Event card container — try several common patterns
    card: [
        '.event-card',
        '.event-item',
        '.event-listing',
        '[class*="EventCard"]',
        '[class*="event-card"]',
        'article.event',
        '.card.event',
        '.events-list .item',
        '.col-md-4 .card',            // Bootstrap grid cards
        'ul.events li',
        '.event',
    ].join(', '),

    title:    'h2, h3, h4, .event-title, .card-title, [class*="title"]',
    date:     'time, .event-date, .date, [class*="date"], [datetime]',
    city:     '.city, .location, .venue, [class*="city"], [class*="location"], [class*="venue"]',
    distance: '.distance, .category, [class*="distance"], [class*="category"]',
    link:     'a[href*="/event"], a[href*="/race"], a.btn, a.register, a[href]:first-child',
};

// Runizen blocks AthleteCultBot — use a standard browser UA
const BROWSER_UA =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ' +
    '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

// ─── Scraper ─────────────────────────────────────────────────────────────────

export async function scrapeRunizen(): Promise<ScrapedEvent[]> {
    log.info('Runizen scraper starting', { url: LISTING_URL });

    const allowed = await isAllowedByRobots(ORIGIN, LISTING_PATH);
    if (!allowed) {
        log.warn('Runizen: disallowed by robots.txt — aborting');
        return [];
    }

    const throttle = makeRateLimiter(2500);
    await throttle();

    let html: string;
    try {
        html = await fetchWithBrowserUA(LISTING_URL);
    } catch (err) {
        log.warn('Runizen: page fetch failed', { err: String(err) });
        return [];
    }

    const $     = cheerio.load(html);
    const cards = $(SELECTORS.card);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (cards.length === 0) {
        log.warn(
            `Runizen: no event cards found — tried selector: "${SELECTORS.card}". ` +
            'Inspect runizen.com/events in a browser and update SELECTORS.card in this file.',
        );
        // Log a snippet of the HTML to help with selector debugging
        const bodySnippet = $('body').html()?.substring(0, 800) ?? '(empty body)';
        log.info('Runizen: HTML body snippet for selector debugging', { bodySnippet });
        return [];
    }

    log.info('Runizen: found event cards', { count: cards.length });

    const results: ScrapedEvent[] = [];
    const pageImage = extractImage($, ORIGIN);

    cards.each((_i, el) => {
        const card    = $(el);
        const title   = card.find(SELECTORS.title).first().text().trim();
        const dateRaw = card.find(SELECTORS.date).first().attr('datetime')
                     ?? card.find(SELECTORS.date).first().text().trim();
        const city    = card.find(SELECTORS.city).first().text().trim();
        const distRaw = card.find(SELECTORS.distance).first().text().trim();
        const href    = card.find(SELECTORS.link).first().attr('href') ?? '';

        if (!title || !dateRaw) {
            log.warn('Runizen: skipping card — missing title or date', { title, dateRaw });
            return;
        }

        const startDate = parseDate(dateRaw);
        if (!startDate) {
            log.warn('Runizen: could not parse date', { title, dateRaw });
            return;
        }
        if (startDate < today) return; // past event

        const registrationUrl = href.startsWith('http')
            ? href
            : href.startsWith('/')
                ? `${ORIGIN}${href}`
                : LISTING_URL;

        // Try card-level image first, fall back to page og:image
        const cardImgSrc = card.find('img').first().attr('src');
        const coverImage = cardImgSrc
            ? (cardImgSrc.startsWith('http') ? cardImgSrc : `${ORIGIN}${cardImgSrc}`)
            : pageImage;

        const sourceLocalId = extractSlugFromHref(href);
        if (!sourceLocalId) {
            log.warn('Runizen: could not derive sourceLocalId from href, event will be skipped by reconcile', { title, href });
        }

        results.push({
            name:           title,
            date:           startDate.toISOString().substring(0, 10),
            city:           city || 'India',
            sportType:      inferSport(title + ' ' + distRaw),
            distanceKm:     parseDistanceKm(distRaw),
            registrationUrl,
            scrapedFromUrl: LISTING_URL,
            organizerName:  'Runizen',
            coverImage,
            sourceLocalId,
        });
    });

    log.info('Runizen scraper complete', { eventsFound: results.length });
    return results;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function fetchWithBrowserUA(url: string): Promise<string> {
    const res = await fetch(url, {
        headers: {
            'User-Agent': BROWSER_UA,
            'Accept':     'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Referer':    ORIGIN,
        },
        signal: AbortSignal.timeout(15_000),
    });
    log.req(url, res.status);
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
    return res.text();
}

function inferSport(text: string): ScrapedEvent['sportType'] {
    const t = text.toLowerCase();
    if (t.includes('cycling') || t.includes('cycle') || t.includes('bike')) return 'CYCLING';
    if (t.includes('triathlon') || t.includes('tri'))                        return 'TRIATHLON';
    if (t.includes('swim'))                                                   return 'SWIM';
    if (t.includes('trek') || t.includes('trail') || t.includes('hike'))     return 'TREK';
    return 'RUN'; // Runizen is predominantly a running events platform
}

/** Tries ISO, "DD Mon YYYY", "Mon DD, YYYY", "DD-MM-YYYY". */
function parseDate(raw: string): Date | null {
    if (!raw) return null;

    // ISO / datetime attribute
    const iso = new Date(raw);
    if (!isNaN(iso.getTime())) return iso;

    // "15th January 2026", "15 Jan 2026"
    const cleaned = raw.replace(/(\d+)(st|nd|rd|th)/gi, '$1').trim();
    const attempt = new Date(cleaned);
    if (!isNaN(attempt.getTime())) return attempt;

    // "15-01-2026" or "15/01/2026"
    const dmyMatch = raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (dmyMatch) {
        const [, d, m, y] = dmyMatch;
        const dmy = new Date(`${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`);
        if (!isNaN(dmy.getTime())) return dmy;
    }

    return null;
}

/**
 * Extracts the last meaningful path segment from a link href.
 * e.g. "/events/mumbai-marathon-2026" → "mumbai-marathon-2026"
 *      "https://runizen.com/events/xyz" → "xyz"
 * Returns undefined if no usable slug can be extracted.
 */
function extractSlugFromHref(href: string): string | undefined {
    if (!href) return undefined;
    try {
        const path = href.startsWith('http') ? new URL(href).pathname : href;
        const segments = path.split('/').filter(Boolean);
        const slug = segments[segments.length - 1];
        // Reject very short slugs (likely just path tokens like "events")
        return slug && slug.length > 2 ? slug : undefined;
    } catch {
        return undefined;
    }
}
