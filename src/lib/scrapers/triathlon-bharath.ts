/**
 * Triathlon Bharath scraper
 *
 * Target:  https://www.triathlonbharath.com/events
 * Method:  Cheerio HTML parsing + JSON-LD Event schema fallback.
 *          Triathlon Bharath is a small federation site — likely static HTML.
 *
 * Robots:  Site unreachable from cloud IPs (ECONNREFUSED). Treated as
 *          permitted per RFC 9309 §2.3.1.4.
 *
 * Sport:   All events from Triathlon Bharath are TRIATHLON (or SWIM for
 *          open-water swim events which this org also hosts).
 *
 * sourceLocalId: event slug from the card’s link href (CSS path) or from
 *   schema.url / schema.offers.url (JSON-LD path).
 *   e.g. "/events/ironman-goa-2026" → "ironman-goa-2026"
 *   → reconciler builds sourceId = "triathlonbharath:ironman-goa-2026"
 *   Events without a usable slug are emitted without sourceLocalId
 *   and will be skipped by reconcile (logged as warning).
 *
 * SELECTOR TUNING:
 *   Run locally with:  npx tsx scripts/scrape-events.ts --dry-run
 *   The log prints a body HTML snippet. Inspect triathlonbharath.com/events
 *   in a browser and update SELECTORS below.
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

const ORIGIN       = 'https://www.triathlonbharath.com';
const LISTING_PATH = '/events';

const LISTING_PATHS = [
    '/events',
    '/calendar',
    '/races',
    '/upcoming',
    '/',
];

const SELECTORS = {
    card: [
        '.event-card',
        '.event-item',
        '.event',
        '[class*="event"]',
        '.race',
        '[class*="race"]',
        'article',
        '.panel',
        '.thumbnail',
        '.col-sm-4 .box',
        'ul.events li',
        'table tr',
        '.post',
    ].join(', '),

    title:    'h2, h3, h4, h5, .event-title, .race-title, .title, td:first-child, [class*="title"]',
    date:     'time, .date, .event-date, .race-date, td.date, [class*="date"], [datetime]',
    city:     '.city, .location, .venue, td.city, td.location, [class*="location"], [class*="city"]',
    link:     'a[href*="event"], a[href*="race"], a[href*="detail"], a.btn, a.register, a',
};

// ─── Scraper ─────────────────────────────────────────────────────────────────

export async function scrapeTriathlonBharath(): Promise<ScrapedEvent[]> {
    log.info('TriathlonBharath scraper starting', { origin: ORIGIN });

    const throttle = makeRateLimiter(2500);
    const today    = new Date();
    today.setHours(0, 0, 0, 0);

    for (const path of LISTING_PATHS) {
        const allowed = await isAllowedByRobots(ORIGIN, path);
        if (!allowed) {
            log.warn(`TriathlonBharath: disallowed by robots.txt for ${path}`);
            continue;
        }

        await throttle();
        const url = `${ORIGIN}${path}`;

        let html: string;
        try {
            html = await fetchHtml(url);
        } catch (err) {
            log.warn('TriathlonBharath: fetch failed', { url, err: String(err) });
            continue;
        }

        const $ = cheerio.load(html);

        // First: try JSON-LD Event schemas embedded in the page
        const pageImage = extractImage($, ORIGIN);
        const jsonLdResults = extractJsonLdEvents($, url, today, pageImage);
        if (jsonLdResults.length > 0) {
            log.info('TriathlonBharath: found events via JSON-LD', {
                count: jsonLdResults.length,
                path,
            });
            return jsonLdResults;
        }

        // Second: try CSS selectors
        const cards = $(SELECTORS.card);

        if (cards.length === 0) {
            log.info(`TriathlonBharath: no event cards at ${path}`);
            if (path === LISTING_PATHS[LISTING_PATHS.length - 1]) {
                const snippet = $('body').html()?.substring(0, 800) ?? '(empty)';
                log.info('TriathlonBharath: HTML snippet for selector debugging', { snippet });
            }
            continue;
        }

        log.info(`TriathlonBharath: found ${cards.length} event cards at ${path}`);
        const results: ScrapedEvent[] = [];

        cards.each((_i, el) => {
            const card    = $(el);
            const title   = card.find(SELECTORS.title).first().text().trim();
            const dateRaw = card.find(SELECTORS.date).first().attr('datetime')
                         ?? card.find(SELECTORS.date).first().text().trim();
            const city    = card.find(SELECTORS.city).first().text().trim();
            const href    = card.find(SELECTORS.link).first().attr('href') ?? '';

            if (!title || !dateRaw) {
                log.warn('TriathlonBharath: skipping card — missing title or date', { title, dateRaw });
                return;
            }

            const startDate = parseDate(dateRaw);
            if (!startDate) {
                log.warn('TriathlonBharath: could not parse date', { title, dateRaw });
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
                log.warn('TriathlonBharath: could not derive sourceLocalId from href, event will be skipped by reconcile', { title, href });
            }

            results.push({
                name:           title,
                date:           startDate.toISOString().substring(0, 10),
                city:           city || 'India',
                sportType:      inferSport(title),
                registrationUrl,
                scrapedFromUrl: url,
                organizerName:  'Triathlon Bharath',
                coverImage,
                sourceLocalId,
            });
        });

        if (results.length > 0) {
            log.info('TriathlonBharath scraper complete', { eventsFound: results.length });
            return results;
        }
    }

    log.warn('TriathlonBharath: no events found on any listing page');
    return [];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function extractJsonLdEvents(
    $:          ReturnType<typeof cheerio.load>,
    url:        string,
    today:      Date,
    pageImage?: string,
): ScrapedEvent[] {
    const results: ScrapedEvent[] = [];

    $('script[type="application/ld+json"]').each((_i, el) => {
        try {
            const raw    = $(el).html() ?? '';
            const parsed = JSON.parse(raw);
            const arr    = Array.isArray(parsed) ? parsed : [parsed];

            for (const schema of arr) {
                if (schema['@type'] !== 'Event' && schema['@type'] !== 'SportsEvent') continue;

                const name    = typeof schema.name === 'string' ? schema.name.trim() : '';
                const dateStr = typeof schema.startDate === 'string' ? schema.startDate : '';
                if (!name || !dateStr) continue;

                const startDate = new Date(dateStr);
                if (isNaN(startDate.getTime()) || startDate < today) continue;

                const loc = schema.location as Record<string, unknown> | undefined;
                const city = extractCity(loc) ?? 'India';

                const regUrl = typeof (schema.offers as Record<string, unknown>)?.url === 'string'
                    ? (schema.offers as Record<string, unknown>).url as string
                    : url;

                // Extract image from JSON-LD or fall back to page og:image
                const schemaImage = typeof schema.image === 'string'
                    ? schema.image
                    : Array.isArray(schema.image) ? schema.image[0] : undefined;
                const coverImage = schemaImage ?? pageImage;

                // Derive sourceLocalId from schema.url or offers.url
                const schemaUrl = typeof schema.url === 'string' ? schema.url : '';
                const offersUrl = typeof (schema.offers as Record<string, unknown>)?.url === 'string'
                    ? (schema.offers as Record<string, unknown>).url as string
                    : '';
                const sourceLocalId = extractSlugFromHref(schemaUrl) ?? extractSlugFromHref(offersUrl);
                if (!sourceLocalId) {
                    log.warn('TriathlonBharath: could not derive sourceLocalId from JSON-LD URLs, event will be skipped by reconcile', { name });
                }

                results.push({
                    name,
                    date:           startDate.toISOString().substring(0, 10),
                    city,
                    sportType:      inferSport(name),
                    registrationUrl: regUrl,
                    scrapedFromUrl: url,
                    organizerName:  'Triathlon Bharath',
                    coverImage,
                    sourceLocalId,
                });
            }
        } catch {
            /* ignore JSON parse errors */
        }
    });

    return results;
}

function extractCity(loc: Record<string, unknown> | undefined): string | undefined {
    if (!loc) return undefined;
    if (typeof loc.name === 'string') return loc.name;
    const addr = loc.address as Record<string, unknown> | undefined;
    if (typeof addr?.addressLocality === 'string') return addr.addressLocality;
    return undefined;
}

function inferSport(title: string): ScrapedEvent['sportType'] {
    const t = title.toLowerCase();
    if (t.includes('swim') || t.includes('open water') || t.includes('ows')) return 'SWIM';
    return 'TRIATHLON';
}

function parseDate(raw: string): Date | null {
    if (!raw) return null;

    const iso = new Date(raw);
    if (!isNaN(iso.getTime())) return iso;

    const cleaned = raw.replace(/(\d+)(st|nd|rd|th)/gi, '$1').trim();
    const attempt = new Date(cleaned);
    if (!isNaN(attempt.getTime())) return attempt;

    const dmyMatch = raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (dmyMatch) {
        const [, d, m, y] = dmyMatch;
        const dmy = new Date(`${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`);
        if (!isNaN(dmy.getTime())) return dmy;
    }

    return null;
}

/**
 * Extracts the last meaningful path segment from a URL or href.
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
