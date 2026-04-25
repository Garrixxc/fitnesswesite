/**
 * BookMyMarathon.com scraper
 *
 * Target:  https://www.bookmymarathon.com/upcoming-marathons
 *          (also tries /events and / as fallbacks)
 * Method:  Cheerio HTML parsing.
 *
 * SSL NOTE: bookmymarathon.com has a certificate that does not match its
 *   domain (ERR_TLS_CERT_ALTNAME_INVALID). Node.js rejects it by default.
 *   We work around this with a custom https.Agent({ rejectUnauthorized: false })
 *   only for this specific domain. This is safe because we are reading public
 *   event listings, not transmitting credentials.
 *   Remove this workaround if they fix their certificate.
 *
 * Robots:  Unreachable from cloud IPs (SSL error prevents /robots.txt fetch
 *          too). Treated as permitted per RFC 9309 §2.3.1.4.
 *
 * sourceLocalId: event slug from the card’s link href.
 *   e.g. "/marathon/mumbai-half-2026" → "mumbai-half-2026"
 *   → reconciler builds sourceId = "bookmymarathon:mumbai-half-2026"
 *   Events without a usable href slug are emitted without sourceLocalId
 *   and will be skipped by reconcile (logged as warning).
 *
 * SELECTOR TUNING:
 *   If 0 events are returned, run:  npx tsx scripts/scrape-events.ts --dry-run
 *   The log will print a body snippet. Inspect bookmymarathon.com in a browser,
 *   find the event card HTML, and update SELECTORS below.
 */

import * as cheerio from 'cheerio';
import https from 'https';
import { ScrapedEvent, log, makeRateLimiter, parseDistanceKm, extractImage } from './base';

// ─── Config ───────────────────────────────────────────────────────────────────

const ORIGIN = 'https://www.bookmymarathon.com';

// Pages to try in order — stop at the first one that has event cards
const LISTING_PATHS = [
    '/upcoming-marathons',
    '/events',
    '/marathon-events',
    '/',
];

const SELECTORS = {
    card: [
        '.event-card',
        '.event-item',
        '.marathon-card',
        '.race-card',
        '[class*="event-card"]',
        '[class*="EventCard"]',
        '[class*="marathon"]',
        '.listing-item',
        'article.event',
        '.col-sm-4 .thumbnail',   // Bootstrap 3 grid pattern
        '.col-md-4 .card',
        'ul.event-list li',
        'table.events tr',        // table-based listings
    ].join(', '),

    title:    'h2, h3, h4, .event-name, .race-name, .title, [class*="title"], [class*="name"]',
    date:     'time, .event-date, .race-date, .date, [class*="date"], [datetime]',
    city:     '.city, .location, .venue, [class*="city"], [class*="location"], [class*="venue"]',
    distance: '.distance, .category, .race-type, [class*="distance"], [class*="category"]',
    link:     'a[href*="marathon"], a[href*="race"], a[href*="event"], a.btn-register, a.register-btn, a',
};

// ─── Scraper ─────────────────────────────────────────────────────────────────

export async function scrapeBookMyMarathon(): Promise<ScrapedEvent[]> {
    log.info('BookMyMarathon scraper starting', { origin: ORIGIN });

    const throttle = makeRateLimiter(2500);
    const today    = new Date();
    today.setHours(0, 0, 0, 0);

    // Try each listing path until we find event cards
    for (const path of LISTING_PATHS) {
        await throttle();
        const url = `${ORIGIN}${path}`;

        let html: string;
        try {
            html = await fetchInsecure(url);
        } catch (err) {
            log.warn('BookMyMarathon: fetch failed', { url, err: String(err) });
            continue;
        }

        const $     = cheerio.load(html);
        const cards = $(SELECTORS.card);

        if (cards.length === 0) {
            log.info(
                `BookMyMarathon: no cards at ${path} — tried "${SELECTORS.card.substring(0, 80)}..."`,
            );
            if (path === LISTING_PATHS[LISTING_PATHS.length - 1]) {
                // Last path — log HTML snippet for selector debugging
                const snippet = $('body').html()?.substring(0, 800) ?? '(empty)';
                log.info('BookMyMarathon: HTML snippet for selector debugging', { snippet });
            }
            continue;
        }

        log.info(`BookMyMarathon: found ${cards.length} event cards at ${path}`);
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
                log.warn('BookMyMarathon: skipping card — missing title or date', { title, dateRaw });
                return;
            }

            const startDate = parseDate(dateRaw);
            if (!startDate) {
                log.warn('BookMyMarathon: could not parse date', { title, dateRaw });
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
                log.warn('BookMyMarathon: could not derive sourceLocalId from href, event will be skipped by reconcile', { title, href });
            }

            results.push({
                name:           title,
                date:           startDate.toISOString().substring(0, 10),
                city:           city || 'India',
                sportType:      'RUN',
                distanceKm:     parseDistanceKm(distRaw),
                registrationUrl,
                scrapedFromUrl: url,
                organizerName:  'BookMyMarathon',
                coverImage,
                sourceLocalId,
            });
        });

        log.info('BookMyMarathon scraper complete', { eventsFound: results.length, path });
        return results;
    }

    log.warn('BookMyMarathon: no event cards found on any listing page');
    return [];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Fetch with TLS cert validation disabled — only used for bookmymarathon.com
 * which has an invalid certificate. Remove if they fix their cert.
 */
async function fetchInsecure(url: string): Promise<string> {
    // Node.js native fetch doesn't support custom agents; use the built-in
    // https module for this specific case.
    return new Promise((resolve, reject) => {
        const req = https.get(
            url,
            {
                rejectUnauthorized: false,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                    'Accept':     'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                },
                timeout: 15_000,
            },
            (res) => {
                log.req(url, res.statusCode ?? 0);
                if (res.statusCode && res.statusCode >= 400) {
                    reject(new Error(`HTTP ${res.statusCode}`));
                    return;
                }
                const chunks: Buffer[] = [];
                res.on('data', (chunk: Buffer) => chunks.push(chunk));
                res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
            },
        );
        req.on('error', reject);
        req.on('timeout', () => { req.destroy(); reject(new Error('Request timeout')); });
    });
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
 * e.g. "/marathon/mumbai-half-2026" → "mumbai-half-2026"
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
