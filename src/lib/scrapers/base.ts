/**
 * Scraper base utilities
 * - RobotsChecker: fetch and parse robots.txt before crawling
 * - RateLimiter:   enforce minimum delay between requests
 * - Logger:        timestamped, structured audit log to stdout
 * - ScrapedEvent:  canonical type returned by every site-specific scraper
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ScrapedEvent {
    /** Raw event title from the source site */
    name: string;
    /** ISO-8601 date string (e.g. "2026-09-14") */
    date: string;
    city: string;
    state?: string;
    /** "RUN" | "CYCLING" | "TRIATHLON" | "SWIM" | "TREK" | "OTHER" */
    sportType: 'RUN' | 'CYCLING' | 'TRIATHLON' | 'SWIM' | 'TREK' | 'OTHER';
    /** Primary race distance in km (undefined when multiple categories exist) */
    distanceKm?: number;
    /** Direct registration URL on the source site — never redirected through us */
    registrationUrl: string;
    /** Source page URL this event was parsed from */
    scrapedFromUrl: string;
    organizerName?: string;
    /** Cover image URL scraped from the event page (og:image or card img) */
    coverImage?: string;
    /**
     * Stable per-source identifier for this event (NOT prefixed).
     * The reconciler namespaces it: final sourceId = `${source}:${sourceLocalId}`.
     * Required for any scraper that wants reconcile-tracking; if absent the
     * event is skipped during reconcile.
     */
    sourceLocalId?: string;
}

/** Extracts og:image or first usable img from a Cheerio document. */
export function extractImage(
    $: ReturnType<typeof import('cheerio').load>,
    origin: string,
): string | undefined {
    // Prefer og:image meta tag
    const ogImage = $('meta[property="og:image"]').attr('content')
                 ?? $('meta[name="twitter:image"]').attr('content');
    if (ogImage) {
        const resolved = resolveUrl(ogImage, origin);
        if (resolved) return resolved;
    }

    // Fall back to first prominent img (skip tiny icons/logos)
    let found: string | undefined;
    $('img').each((_i, el) => {
        if (found) return;
        const src = $(el).attr('src') ?? '';
        if (!src || src.startsWith('data:')) return;
        // Skip very small images (likely icons) if width/height attrs present
        const w = parseInt($(el).attr('width') ?? '9999', 10);
        const h = parseInt($(el).attr('height') ?? '9999', 10);
        if (w < 100 || h < 80) return;
        found = resolveUrl(src, origin);
    });
    return found;
}

function resolveUrl(src: string, origin: string): string | undefined {
    if (!src) return undefined;
    if (src.startsWith('http://') || src.startsWith('https://')) return src;
    if (src.startsWith('//')) return `https:${src}`;
    if (src.startsWith('/') && origin && origin !== 'null') return `${origin}${src}`;
    // Can't resolve relative URLs without a valid origin — skip
    if (!src.startsWith('http')) return undefined;
    return src;
}

// ─── Logger ──────────────────────────────────────────────────────────────────

export const log = {
    info:  (msg: string, data?: unknown) => _log('INFO',  msg, data),
    warn:  (msg: string, data?: unknown) => _log('WARN',  msg, data),
    error: (msg: string, data?: unknown) => _log('ERROR', msg, data),
    req:   (url: string, status: number | string) =>
        _log('REQUEST', `${status} ${url}`),
};

function _log(level: string, msg: string, data?: unknown) {
    const ts   = new Date().toISOString();
    const line = data !== undefined
        ? `[${ts}] [${level}] ${msg} ${JSON.stringify(data)}`
        : `[${ts}] [${level}] ${msg}`;
    console.log(line);
}

// ─── Rate limiter ─────────────────────────────────────────────────────────────

/**
 * Returns a function you call before each HTTP request.
 * The first call is instant; subsequent calls wait until
 * at least `minDelayMs` has elapsed since the last call.
 */
export function makeRateLimiter(minDelayMs = 2500) {
    let lastAt = 0;
    return async function throttle(): Promise<void> {
        const now    = Date.now();
        const waited = now - lastAt;
        if (lastAt > 0 && waited < minDelayMs) {
            const sleepMs = minDelayMs - waited;
            await sleep(sleepMs);
        }
        lastAt = Date.now();
    };
}

// ─── Robots.txt checker ───────────────────────────────────────────────────────

const USER_AGENT_TOKEN = 'AthleteCultBot'; // token used in robots.txt matching

export const SCRAPER_UA =
    'AthleteCultBot/1.0 (https://athletecult.com/about; contact@athletecult.com)';

/**
 * Fetches /robots.txt for the given origin and returns whether the given
 * path is allowed for our bot.
 *
 * Convention: if robots.txt is absent (404 / network error), crawling is
 * considered permitted (RFC 9309 §2.3.1.4).
 */
export async function isAllowedByRobots(
    origin: string,
    path: string,
): Promise<boolean> {
    const robotsUrl = `${origin}/robots.txt`;
    log.info('Checking robots.txt', { robotsUrl });

    let text: string;
    try {
        const res = await fetch(robotsUrl, {
            headers: { 'User-Agent': SCRAPER_UA },
            signal:  AbortSignal.timeout(8_000),
        });
        log.req(robotsUrl, res.status);

        if (res.status === 404) {
            log.info('No robots.txt found — crawling permitted by convention');
            return true;
        }
        if (!res.ok) {
            log.warn('robots.txt fetch failed — assuming permitted', { status: res.status });
            return true;
        }
        text = await res.text();
    } catch (err) {
        log.warn('robots.txt unreachable — assuming permitted', { err: String(err) });
        return true;
    }

    return parseRobotsTxt(text, path);
}

/** Minimal robots.txt parser for our purposes. */
function parseRobotsTxt(text: string, targetPath: string): boolean {
    const lines      = text.split('\n').map(l => l.trim());
    let inOurBlock   = false;
    let inWildcard   = false;
    let explicitDeny = false;

    for (const line of lines) {
        if (line.startsWith('#') || line === '') continue;

        if (/^user-agent:/i.test(line)) {
            const agent = line.replace(/^user-agent:\s*/i, '').trim();
            inOurBlock  = agent === '*' || agent.toLowerCase().includes(USER_AGENT_TOKEN.toLowerCase());
            inWildcard  = agent === '*';
            continue;
        }

        if (inOurBlock && /^disallow:/i.test(line)) {
            const disallowedPath = line.replace(/^disallow:\s*/i, '').trim();
            if (disallowedPath === '' ) continue;            // empty = allow all
            if (disallowedPath === '/') { explicitDeny = true; break; }
            if (targetPath.startsWith(disallowedPath))       { explicitDeny = true; break; }
        }

        if (inOurBlock && /^allow:/i.test(line)) {
            const allowedPath = line.replace(/^allow:\s*/i, '').trim();
            if (targetPath.startsWith(allowedPath)) return true; // explicit allow wins
        }
    }

    return !explicitDeny;
}

// ─── HTTP helper ──────────────────────────────────────────────────────────────

export async function fetchHtml(url: string): Promise<string> {
    const res = await fetch(url, {
        headers: {
            'User-Agent': SCRAPER_UA,
            'Accept':     'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
        signal: AbortSignal.timeout(15_000),
    });
    log.req(url, res.status);
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
    return res.text();
}

export async function fetchJson<T = unknown>(url: string): Promise<T> {
    const res = await fetch(url, {
        headers: {
            'User-Agent': SCRAPER_UA,
            'Accept':     'application/json',
        },
        signal: AbortSignal.timeout(15_000),
    });
    log.req(url, res.status);
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
    return res.json() as Promise<T>;
}

// ─── Image mirroring ──────────────────────────────────────────────────────────

/**
 * Downloads an external event image and uploads it to our S3 bucket.
 * Returns the S3 URL on success, or undefined if anything fails.
 *
 * Handles the IndiaRunning S3 quirk: their objects have `Content-Encoding: base64`
 * set as a metadata mistake — the body bytes ARE the raw image, not base64 text.
 * We validate the JPEG/PNG magic bytes before uploading.
 */
export async function mirrorImageToS3(
    sourceUrl: string | undefined,
    slug: string,
): Promise<string | undefined> {
    if (!sourceUrl) return undefined;

    // Only mirror from external CDNs — skip URLs already on our own bucket
    const ownBucket = process.env.AWS_S3_BUCKET_NAME;
    const ownRegion = process.env.AWS_REGION;
    if (ownBucket && sourceUrl.includes(`${ownBucket}.s3`)) return sourceUrl;

    try {
        const res = await fetch(sourceUrl, {
            headers: { 'User-Agent': SCRAPER_UA, 'Accept': 'image/*,*/*' },
            signal: AbortSignal.timeout(20_000),
        });
        if (!res.ok) {
            log.warn('mirrorImageToS3: fetch failed', { sourceUrl, status: res.status });
            return undefined;
        }

        const contentType = res.headers.get('content-type') ?? 'image/jpeg';
        // Note: IndiaRunning CDN sets Content-Encoding: base64 incorrectly —
        // the body is the raw image. Do NOT base64-decode.
        const bytes = Buffer.from(await res.arrayBuffer());

        // Validate magic bytes: JPEG = ffd8, PNG = 8950
        const magic = bytes.slice(0, 2).toString('hex');
        if (magic !== 'ffd8' && magic !== '8950') {
            log.warn('mirrorImageToS3: invalid image magic bytes', { sourceUrl, magic });
            return undefined;
        }

        const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3');
        const { default: sharp } = await import('sharp');

        const s3 = new S3Client({
            region: ownRegion,
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
            },
        });

        const ext = contentType.includes('png') ? 'png' : 'jpg';
        const key = `events/${slug.substring(0, 60)}-${Date.now()}.${ext}`;

        let uploadBytes: Buffer;
        try {
            uploadBytes = await sharp(bytes)
                .resize(1200, 900, { fit: 'inside', withoutEnlargement: true })
                .jpeg({ quality: 85 })
                .toBuffer();
        } catch {
            uploadBytes = bytes;
        }

        await s3.send(new PutObjectCommand({
            Bucket: ownBucket,
            Key: key,
            Body: uploadBytes,
            ContentType: 'image/jpeg',
        }));

        const url = `https://${ownBucket}.s3.${ownRegion}.amazonaws.com/${key}`;
        log.info('mirrorImageToS3: uploaded', { slug, url });
        return url;
    } catch (err) {
        log.warn('mirrorImageToS3: error', { sourceUrl, err: String(err) });
        return undefined;
    }
}

// ─── Utilities ────────────────────────────────────────────────────────────────

export function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/** Converts a distance label ("HM", "Marathon", "10K", "21.1") to km. */
export function parseDistanceKm(label: string): number | undefined {
    const l = label.trim().toLowerCase();
    if (l === 'marathon' || l === 'm' || l === '42k' || l === '42.2k') return 42.2;
    if (l === 'hm' || l === 'half marathon' || l === 'half' || l === '21k' || l === '21.1k') return 21.1;
    if (l === '10k') return 10;
    if (l === '5k')  return 5;
    if (l === '3k')  return 3;
    if (l === '<5k' || l === 'u5k') return 4;
    if (l === 'ultra' || l === 'u') return undefined;          // variable
    // eslint-disable-next-line security/detect-unsafe-regex -- simple linear pattern, no backtracking risk
    const match = l.match(/^(\d+(?:\.\d+)?)\s*k(?:m)?$/);
    if (match) return parseFloat(match[1]);
    return undefined;
}

/** Slugifies an event name + date for Prisma uniqueness. */
export function makeSlug(name: string, dateStr: string): string {
    const base = name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .substring(0, 60);
    const d = dateStr.replace(/-/g, '').substring(0, 8);
    return `${base}-${d}`;
}
