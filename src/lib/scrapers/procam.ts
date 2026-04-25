/**
 * Procam International scraper
 *
 * Architecture (confirmed 2026-04-04):
 *   procam.in        — corporate branding site, NO event pages
 *   *.procam.in      — each flagship race has its OWN subdomain:
 *                        tatamumbaimarathon.procam.in
 *                        vedantadelhihalfmarathon.procam.in
 *                        tcsworld10k.procam.in
 *                        tatasteelworld25k.procam.in
 *
 * Each subdomain is a Next.js SSR site. The event date is rendered as
 * plain text in the body ("17th January 2027"). There is no JSON-LD or
 * og:date — we extract the date with a regex over the full body text.
 *
 * City is known per-subdomain (hardcoded in KNOWN_EVENTS).
 *
 * Robots:  procam.in/robots.txt → "User-agent: * / Allow: /" — permitted.
 *          Each subdomain also allows all bots (same robots.txt).
 *
 * sourceLocalId: subdomain name extracted from event URL hostname.
 *   e.g. "tatamumbaimarathon" from tatamumbaimarathon.procam.in
 *   → reconciler builds sourceId = "procam:tatamumbaimarathon"
 *   Maximally stable since subdomains are hardcoded in KNOWN_EVENTS.
 *
 * Add new events to KNOWN_EVENTS when Procam announces a new race
 * (check procam.in homepage for new subdomain links).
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

// ─── Known Procam event subdomains ────────────────────────────────────────────

interface ProcamEvent {
    url:   string;  // full subdomain URL
    city:  string;  // known city (not on the page in structured form)
    state: string;
}

/**
 * Confirmed Procam event subdomains as of 2026-04-04.
 * Add new entries here when Procam announces new races.
 */
const KNOWN_EVENTS: ProcamEvent[] = [
    {
        url:   'https://tatamumbaimarathon.procam.in',
        city:  'Mumbai',
        state: 'Maharashtra',
    },
    {
        url:   'https://vedantadelhihalfmarathon.procam.in',
        city:  'Delhi',
        state: 'Delhi',
    },
    {
        url:   'https://tcsworld10k.procam.in',
        city:  'Bengaluru',
        state: 'Karnataka',
    },
    {
        url:   'https://tatasteelworld25k.procam.in',
        city:  'Kolkata',
        state: 'West Bengal',
    },
];

// Regex that matches date strings present in Procam page body text:
//   "17th January 2027"  "17th JANUARY, 2027"
//   "October 18, 2026"   "APRIL 26, 2026"
//   "26th APRIL, 2026"   "20 December 2026"
const DATE_RE = /\b(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9}),?\s+(\d{4})\b|\b([A-Za-z]{3,9})\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/gi;

// ─── Scraper ─────────────────────────────────────────────────────────────────

export async function scrapeProcam(): Promise<ScrapedEvent[]> {
    log.info('Procam scraper starting', { subdomains: KNOWN_EVENTS.length });

    const throttle = makeRateLimiter(2500);
    const today    = new Date();
    today.setHours(0, 0, 0, 0);

    const results: ScrapedEvent[] = [];

    for (const event of KNOWN_EVENTS) {
        // Robots.txt check per subdomain
        const origin  = new URL(event.url).origin;
        const allowed = await isAllowedByRobots(origin, '/');
        if (!allowed) {
            log.warn('Procam: disallowed by robots.txt', { url: event.url });
            continue;
        }

        await throttle();

        let html: string;
        try {
            html = await fetchHtml(event.url);
        } catch (err) {
            log.warn('Procam: fetch failed', { url: event.url, err: String(err) });
            continue;
        }

        const $ = cheerio.load(html);

        // Event name — prefer <title>, fall back to first <h1>
        const rawTitle = $('title').first().text().trim()
                      || $('h1').first().text().trim();
        // Strip boilerplate prefixes injected by Procam's CMS
        const name = rawTitle
            .replace(/^welcome\s+to\s+/i, '')
            .replace(/^join\s+/i, '')
            .replace(/^the\s+/i, '')
            .replace(/[!]+$/, '')
            .trim() || 'Procam Event';

        // Extract date from body text using regex
        const bodyText  = $('body').text();
        const startDate = extractFirstFutureDate(bodyText, today);

        if (!startDate) {
            log.warn('Procam: could not find a future date in page text', {
                url:  event.url,
                name,
            });
            continue;
        }

        // Registration URL — prefer a "register" link, fall back to subdomain root
        const regHref = $('a[href*="register"], a[href*="registration"]').first().attr('href') ?? '';
        const registrationUrl = regHref.startsWith('http')
            ? regHref
            : event.url;

        const coverImage = extractImage($, new URL(event.url).origin);

        log.info('Procam: found event', {
            name,
            date: startDate.toISOString().substring(0, 10),
            city: event.city,
            coverImage: coverImage ?? '(none)',
        });

        // sourceLocalId = subdomain name (e.g. "tatamumbaimarathon")
        const sourceLocalId = new URL(event.url).hostname.split('.')[0];

        results.push({
            name,
            date:           startDate.toISOString().substring(0, 10),
            city:           event.city,
            state:          event.state,
            sportType:      'RUN',
            registrationUrl,
            scrapedFromUrl: event.url,
            organizerName:  'Procam International',
            coverImage,
            sourceLocalId,
        });
    }

    log.info('Procam scraper complete', { eventsFound: results.length });
    return results;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Scans body text for date patterns and returns the first one that is in
 * the future. Returns null if none found.
 *
 * Handles:
 *   "17th January 2027"   "17 January 2027"
 *   "October 18, 2026"    "October 18 2026"
 *   "26 April 2026"
 */
function extractFirstFutureDate(text: string, today: Date): Date | null {
    // Reset lastIndex before iterating
    DATE_RE.lastIndex = 0;

    let match: RegExpExecArray | null;
    const candidates: Date[] = [];

    while ((match = DATE_RE.exec(text)) !== null) {
        let dateStr: string;

        if (match[1] && match[2] && match[3]) {
            // "17th January 2027" → "17 January 2027"
            dateStr = `${match[1]} ${match[2]} ${match[3]}`;
        } else if (match[4] && match[5] && match[6]) {
            // "October 18, 2026" → "October 18 2026"
            dateStr = `${match[4]} ${match[5]} ${match[6]}`;
        } else {
            continue;
        }

        const d = new Date(dateStr);
        if (!isNaN(d.getTime())) candidates.push(d);
    }

    // Return the earliest future date
    const future = candidates.filter(d => d >= today).sort((a, b) => a.getTime() - b.getTime());
    return future[0] ?? null;
}
