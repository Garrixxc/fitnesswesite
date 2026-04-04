/**
 * Procam International scraper
 *
 * Target:  https://procam.in
 * Method:  Cheerio HTML parsing of the events listing page.
 *
 * Robots:  procam.in/robots.txt → "User-agent: * / Allow: /" — fully permitted.
 *
 * NOTE:    As of April 2026, procam.in's /events route returns a 404 (their
 *          Next.js app does not server-render that path) and individual event
 *          pages are also unreachable without JavaScript execution.
 *          The scraper will attempt the listing URL, log what it finds, and
 *          gracefully return [] when no events are parsed.
 *
 *          When Procam exposes a static / SSR listing page, update
 *          LISTING_URL and the SELECTORS below to match the HTML structure.
 *          A Cheerio selector audit against the live page is the only change
 *          needed — all rate-limiting, robots.txt, and dedup logic is reused.
 *
 * HOW TO FIND SELECTORS:
 *   curl -A "AthleteCultBot/1.0" https://procam.in/events | \
 *     python3 -c "import sys; print(sys.stdin.read()[:5000])"
 *   Then update SELECTORS below to match the actual card HTML.
 */

import * as cheerio from 'cheerio';
import {
    ScrapedEvent,
    fetchHtml,
    isAllowedByRobots,
    log,
    makeRateLimiter,
    parseDistanceKm,
} from './base.js';

// ─── Configuration ────────────────────────────────────────────────────────────

const ORIGIN      = 'https://procam.in';
const LISTING_PATH = '/events';
const LISTING_URL  = `${ORIGIN}${LISTING_PATH}`;

/**
 * CSS selectors to update when the site's HTML structure changes.
 * Audit with: cheerio.load(html)('.event-card').length
 */
const SELECTORS = {
    card:            '.event-card, [class*="event-item"], article.event',
    title:           'h2, h3, [class*="title"], [class*="name"]',
    date:            '[class*="date"], time',
    city:            '[class*="city"], [class*="location"]',
    distance:        '[class*="distance"], [class*="category"]',
    registerLink:    'a[href*="register"], a[class*="register"], a[href*="event"]',
};

// Known Procam events that can be individually checked when listing is unavailable
const KNOWN_EVENT_SLUGS = [
    '/tata-mumbai-marathon',
    '/airtel-delhi-half-marathon',
    '/vedanta-delhi-half-marathon',
    '/standard-chartered-mumbai-marathon',
    '/wipro-championship-of-chase',
    '/tata-steel-kolkata-25k',
];

// ─── Scraper ─────────────────────────────────────────────────────────────────

export async function scrapeProcam(): Promise<ScrapedEvent[]> {
    log.info('Procam scraper starting', { origin: ORIGIN });

    // 1. Robots.txt check
    const allowed = await isAllowedByRobots(ORIGIN, LISTING_PATH);
    if (!allowed) {
        log.warn('Procam: disallowed by robots.txt — aborting');
        return [];
    }

    const throttle = makeRateLimiter(2500);
    const results:  ScrapedEvent[] = [];

    // 2. Attempt the main listing page
    const listingResults = await scrapeListingPage(throttle);
    results.push(...listingResults);

    // 3. If listing returned nothing, fall back to known individual event pages
    if (results.length === 0) {
        log.info('Procam: listing page yielded no events — trying known event pages');
        for (const slug of KNOWN_EVENT_SLUGS) {
            await throttle();
            const pageResults = await scrapeEventPage(`${ORIGIN}${slug}`);
            results.push(...pageResults);
        }
    }

    log.info('Procam scraper complete', { eventsFound: results.length });
    return results;
}

// ─── Listing page parser ──────────────────────────────────────────────────────

async function scrapeListingPage(
    throttle: () => Promise<void>,
): Promise<ScrapedEvent[]> {
    await throttle();

    let html: string;
    try {
        html = await fetchHtml(LISTING_URL);
    } catch (err) {
        log.warn('Procam: listing page fetch failed', { err: String(err) });
        return [];
    }

    const $ = cheerio.load(html);
    const cards = $(SELECTORS.card);

    if (cards.length === 0) {
        log.warn(
            'Procam: no event cards found on listing page. ' +
            'The page likely requires JavaScript to render. ' +
            `Tried selector: "${SELECTORS.card}"`,
        );
        return [];
    }

    log.info('Procam: found event cards on listing page', { count: cards.length });

    const today   = new Date();
    const results: ScrapedEvent[] = [];

    cards.each((_i, el) => {
        const card  = $(el);
        const title = card.find(SELECTORS.title).first().text().trim();
        const dateRaw = card.find(SELECTORS.date).first().text().trim() ||
                        card.find('time').attr('datetime') || '';
        const city  = card.find(SELECTORS.city).first().text().trim();
        const distRaw = card.find(SELECTORS.distance).first().text().trim();
        const href  = card.find(SELECTORS.registerLink).first().attr('href') || '';

        if (!title || !dateRaw) {
            log.warn('Procam: skipping card — missing title or date', { title, dateRaw });
            return;
        }

        const startDate = parseDate(dateRaw);
        if (!startDate || startDate < today) return;

        const registrationUrl = href.startsWith('http')
            ? href
            : href.startsWith('/')
                ? `${ORIGIN}${href}`
                : LISTING_URL;

        results.push({
            name:           title,
            date:           startDate.toISOString().substring(0, 10),
            city:           city || 'India',
            sportType:      'RUN',  // Procam is exclusively running/road racing
            distanceKm:     parseDistanceKm(distRaw),
            registrationUrl,
            scrapedFromUrl: LISTING_URL,
            organizerName:  'Procam International',
        });
    });

    return results;
}

// ─── Individual event page parser ─────────────────────────────────────────────

async function scrapeEventPage(url: string): Promise<ScrapedEvent[]> {
    let html: string;
    try {
        html = await fetchHtml(url);
    } catch (err) {
        log.warn('Procam: event page fetch failed', { url, err: String(err) });
        return [];
    }

    const $    = cheerio.load(html);
    const today = new Date();

    // Check for JSON-LD structured data (Event schema.org) — most reliable
    const jsonLd = $('script[type="application/ld+json"]').text();
    if (jsonLd) {
        try {
            const schemas = JSON.parse(jsonLd);
            const arr     = Array.isArray(schemas) ? schemas : [schemas];
            const eventSchema = arr.find(
                (s: Record<string, unknown>) => s['@type'] === 'Event' || s['@type'] === 'SportsEvent',
            );
            if (eventSchema) {
                return parseJsonLdEvent(eventSchema, url, today);
            }
        } catch {
            /* ignore JSON parse errors */
        }
    }

    // Fallback: look for og: meta tags
    const name      = $('meta[property="og:title"]').attr('content')?.trim() || $('h1').first().text().trim();
    const dateStr   = $('meta[property="event:start_time"]').attr('content') ||
                      $('time').first().attr('datetime') || '';

    if (!name || !dateStr) {
        log.warn('Procam: could not extract event data from page', { url });
        return [];
    }

    const startDate = parseDate(dateStr);
    if (!startDate || startDate < today) return [];

    return [{
        name,
        date:           startDate.toISOString().substring(0, 10),
        city:           'India',
        sportType:      'RUN',
        registrationUrl: url,
        scrapedFromUrl: url,
        organizerName:  'Procam International',
    }];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function parseJsonLdEvent(
    schema: Record<string, unknown>,
    url:    string,
    today:  Date,
): ScrapedEvent[] {
    const name    = typeof schema.name === 'string' ? schema.name.trim() : '';
    const dateStr = typeof schema.startDate === 'string' ? schema.startDate : '';
    if (!name || !dateStr) return [];

    const startDate = new Date(dateStr);
    if (isNaN(startDate.getTime()) || startDate < today) return [];

    const locationObj = schema.location as Record<string, unknown> | undefined;
    const city = typeof locationObj?.address === 'object'
        ? (locationObj.address as Record<string, unknown>)?.addressLocality as string || 'India'
        : typeof locationObj?.name === 'string'
            ? locationObj.name
            : 'India';

    const regUrl = typeof (schema.offers as Record<string, unknown>)?.url === 'string'
        ? (schema.offers as Record<string, unknown>).url as string
        : url;

    return [{
        name,
        date:           startDate.toISOString().substring(0, 10),
        city,
        sportType:      'RUN',
        registrationUrl: regUrl,
        scrapedFromUrl: url,
        organizerName:  'Procam International',
    }];
}

/** Tries several date formats and returns a Date or null. */
function parseDate(raw: string): Date | null {
    if (!raw) return null;

    // ISO already
    const iso = new Date(raw);
    if (!isNaN(iso.getTime())) return iso;

    // "Jan 15 2027", "15 Jan 2027", "January 15, 2027"
    const cleaned = raw.replace(/(\d+)(st|nd|rd|th)/i, '$1');
    const attempt = new Date(cleaned);
    if (!isNaN(attempt.getTime())) return attempt;

    return null;
}
