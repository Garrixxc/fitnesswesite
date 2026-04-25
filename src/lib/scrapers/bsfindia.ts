/**
 * BSF India (Bicycle Sports Federation of India) scraper
 *
 * Target:  https://www.bsfindia.com/events
 * Method:  Cheerio HTML parsing. BSF India is a sports federation site —
 *          typically static HTML with traditional Bootstrap/table layouts.
 *
 * Robots:  Site is unreachable from cloud IPs (ECONNREFUSED). By RFC 9309
 *          §2.3.1.4 we treat an unreachable robots.txt as permitted. The
 *          isAllowedByRobots() call handles this.
 *
 * Sport:   All events from BSF India are CYCLING.
 *
 * sourceLocalId: event slug from the card’s link href.
 *   e.g. "/events/national-cycling-championship" → "national-cycling-championship"
 *   → reconciler builds sourceId = "bsfindia:national-cycling-championship"
 *   Events without a usable href slug are emitted without sourceLocalId
 *   and will be skipped by reconcile (logged as warning).
 *
 * SELECTOR TUNING:
 *   If 0 events are returned, run locally with:
 *     npx tsx scripts/scrape-events.ts --dry-run
 *   The log prints a body HTML snippet. Inspect bsfindia.com/events in a
 *   browser and update SELECTORS below to match the actual HTML structure.
 */

import * as cheerio from 'cheerio';
import {
    ScrapedEvent,
    fetchHtml,
    isAllowedByRobots,
    log,
    makeRateLimiter,
    extractImage,
} from './base';

// ─── Config ───────────────────────────────────────────────────────────────────

const ORIGIN       = 'https://www.bsfindia.com';
const LISTING_PATH = '/events';

// Additional paths to try if /events is empty
const LISTING_PATHS = [
    '/events',
    '/calendar',
    '/race-calendar',
    '/upcoming-events',
];

const SELECTORS = {
    card: [
        '.event-card',
        '.event-item',
        '.event',
        '[class*="event"]',
        '.race-item',
        'article',
        'table.events tr',
        '.panel',                 // Bootstrap 3 panels
        '.col-md-4 .thumbnail',   // Bootstrap 3 grid
        '.col-sm-6 .card',
        'ul.events li',
        '.post',
        '.entry',
    ].join(', '),

    title:    'h2, h3, h4, .event-title, .card-title, .panel-title, td.event-name, [class*="title"]',
    date:     'time, .event-date, .date, td.date, [class*="date"], [datetime]',
    city:     '.city, .location, .venue, td.city, td.location, [class*="city"], [class*="location"]',
    link:     'a[href*="event"], a[href*="race"], a[href*="detail"], a.btn, a.read-more',
};

// ─── Scraper ─────────────────────────────────────────────────────────────────

export async function scrapeBSFIndia(): Promise<ScrapedEvent[]> {
    log.info('BSFIndia scraper starting', { origin: ORIGIN });

    const throttle = makeRateLimiter(2500);
    const today    = new Date();
    today.setHours(0, 0, 0, 0);

    for (const path of LISTING_PATHS) {
        const allowed = await isAllowedByRobots(ORIGIN, path);
        if (!allowed) {
            log.warn(`BSFIndia: disallowed by robots.txt for ${path}`);
            continue;
        }

        await throttle();
        const url = `${ORIGIN}${path}`;

        let html: string;
        try {
            html = await fetchHtml(url);
        } catch (err) {
            log.warn('BSFIndia: fetch failed', { url, err: String(err) });
            continue;
        }

        const $     = cheerio.load(html);
        const cards = $(SELECTORS.card);

        if (cards.length === 0) {
            log.info(`BSFIndia: no event cards at ${path}`);
            if (path === LISTING_PATHS[LISTING_PATHS.length - 1]) {
                const snippet = $('body').html()?.substring(0, 800) ?? '(empty)';
                log.info('BSFIndia: HTML snippet for selector debugging', { snippet });
            }
            continue;
        }

        log.info(`BSFIndia: found ${cards.length} event cards at ${path}`);
        const results: ScrapedEvent[] = [];
        const pageImage = extractImage($, ORIGIN);

        cards.each((_i, el) => {
            const card    = $(el);
            const title   = card.find(SELECTORS.title).first().text().trim();
            const dateRaw = card.find(SELECTORS.date).first().attr('datetime')
                         ?? card.find(SELECTORS.date).first().text().trim();
            const city    = card.find(SELECTORS.city).first().text().trim();
            const href    = card.find(SELECTORS.link).first().attr('href') ?? '';

            if (!title || !dateRaw) {
                log.warn('BSFIndia: skipping card — missing title or date', { title, dateRaw });
                return;
            }

            const startDate = parseDate(dateRaw);
            if (!startDate) {
                log.warn('BSFIndia: could not parse date', { title, dateRaw });
                return;
            }
            if (startDate < today) return;

            const registrationUrl = href.startsWith('http')
                ? href
                : href.startsWith('/')
                    ? `${ORIGIN}${href}`
                    : url;

            const cardImgSrc = card.find('img').first().attr('src');
            const coverImage = cardImgSrc
                ? (cardImgSrc.startsWith('http') ? cardImgSrc : `${ORIGIN}${cardImgSrc}`)
                : pageImage;

            const sourceLocalId = extractSlugFromHref(href);
            if (!sourceLocalId) {
                log.warn('BSFIndia: could not derive sourceLocalId from href, event will be skipped by reconcile', { title, href });
            }

            results.push({
                name:           title,
                date:           startDate.toISOString().substring(0, 10),
                city:           city || 'India',
                state:          extractState(city),
                sportType:      'CYCLING',
                registrationUrl,
                scrapedFromUrl: url,
                organizerName:  'Bicycle Sports Federation of India',
                coverImage,
                sourceLocalId,
            });
        });

        log.info('BSFIndia scraper complete', { eventsFound: results.length });
        return results;
    }

    log.warn('BSFIndia: no events found on any listing page');
    return [];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Best-effort state extraction from a "City, State" or "City - State" string. */
function extractState(location: string): string | undefined {
    const parts = location.split(/[,\-]/);
    return parts.length >= 2 ? parts[parts.length - 1].trim() : undefined;
}

function parseDate(raw: string): Date | null {
    if (!raw) return null;

    const iso = new Date(raw);
    if (!isNaN(iso.getTime())) return iso;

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
 * Returns undefined if no usable slug can be extracted.
 */
function extractSlugFromHref(href: string): string | undefined {
    if (!href) return undefined;
    try {
        const path = href.startsWith('http') ? new URL(href).pathname : href;
        const segments = path.split('/').filter(Boolean);
        const slug = segments[segments.length - 1];
        return slug && slug.length > 2 ? slug : undefined;
    } catch {
        return undefined;
    }
}
