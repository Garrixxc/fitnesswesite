/**
 * Re-fetch each scraped DRAFT event's source URL and pull cover image
 * straight out of __NEXT_DATA__.bannerImageUrl. The scrape pipeline
 * intermittently drops these (likely a redirect/timing edge case in the
 * IndiaRunning scraper) — this script is a safe, idempotent rescue.
 *
 * Run:  npx tsx prisma/backfill-draft-images.ts
 *       npx tsx prisma/backfill-draft-images.ts --dry
 */
import { PrismaClient } from '../src/generated/client';

const db = new PrismaClient();
const DRY = process.argv.includes('--dry');

async function fetchBannerImage(url: string): Promise<string | null> {
    try {
        const res = await fetch(url, {
            redirect: 'follow',
            headers: { 'User-Agent': 'Mozilla/5.0 AthleteCult-Backfill/1.0' },
        });
        if (!res.ok) return null;
        const html = await res.text();
        const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
        if (!m) return null;
        const data = JSON.parse(m[1]);
        const banner = data?.props?.pageProps?.eventInfo?.bannerImageUrl;
        if (Array.isArray(banner) && banner[0] && typeof banner[0] === 'string') {
            return banner[0];
        }
        // Fallback to og:image meta
        const og = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/);
        return og?.[1] ?? null;
    } catch (err) {
        console.warn('  fetch failed:', String(err).slice(0, 80));
        return null;
    }
}

async function main() {
    const drafts = await db.event.findMany({
        where: {
            source: 'scraped',
            status: 'DRAFT',
            coverImage: null,
            scrapedFromUrl: { not: null },
        },
        select: { id: true, slug: true, title: true, scrapedFromUrl: true },
    });

    console.log(`${DRY ? '[dry] ' : ''}Backfilling images for ${drafts.length} DRAFTs without covers...\n`);

    let ok = 0, miss = 0;
    for (const d of drafts) {
        const img = await fetchBannerImage(d.scrapedFromUrl!);
        if (img) {
            console.log(`  🖼  ${d.title.slice(0, 55)}`);
            console.log(`     → ${img.slice(0, 90)}...`);
            if (!DRY) {
                await db.event.update({
                    where: { id: d.id },
                    data: { coverImage: img, images: [img] },
                });
            }
            ok++;
        } else {
            console.log(`  ⬜ ${d.title.slice(0, 55)}  (no image found at source)`);
            miss++;
        }
        // Be polite — don't hammer their server
        await new Promise(r => setTimeout(r, 800));
    }

    console.log(`\n✅ ${DRY ? 'Would update' : 'Updated'} ${ok}/${drafts.length} drafts. ${miss} still without images.`);
}

main()
    .catch((e) => { console.error('Backfill error:', e); process.exit(1); })
    .finally(() => db.$disconnect());
