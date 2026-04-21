/**
 * Re-fetches the correct banner images for IndiaRunning events by
 * re-scraping each event page from IndiaRunning (to get fresh CDN URLs),
 * then properly downloading and uploading to our S3 bucket.
 *
 * Run this after a botched mirror run.
 * Usage: npx tsx scripts/refix-indiarunning-images.ts
 */

import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import sharp from 'sharp';
import { PrismaClient } from '../src/generated/client';

const prisma = new PrismaClient();
const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});
const BUCKET = process.env.AWS_S3_BUCKET_NAME!;
const REGION = process.env.AWS_REGION!;

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36';

// The original slugs from IndiaRunning
const EVENT_SLUGS: { irPath: string; ourSlugPart: string }[] = [
  { irPath: '/events/mumbaifastmarathon-74404',                                    ourSlugPart: 'mumbai-fast-marathon' },
  { irPath: '/events/7th_edition_gurugram_grand_half_marathon_2026_36780',         ourSlugPart: 'gurugram-grand' },
  { irPath: '/events/shimlamashobramarathon2026-43698',                            ourSlugPart: 'shimla' },
  { irPath: '/events/hyderabad_city_slam__10k_summer_run_2026_60340',              ourSlugPart: 'hyderabad-city-slam' },
  { irPath: '/events/kharghar_half_marathon__run_for_education_49177',             ourSlugPart: 'kharghar' },
  { irPath: '/events/birla_opus_paints_celebrate_life_mysuru_hm__10k_run_48160',   ourSlugPart: 'birla' },
  { irPath: '/events/8th_edition_dwarka_half_marathon_2026_21331',                 ourSlugPart: 'dwarka' },
  { irPath: '/events/chasegurugramhalfmarathon2026-23209',                         ourSlugPart: 'chase-gurugram' },
  { irPath: '/events/ranjangaon_marathon_2026_54798',                              ourSlugPart: 'ranjangaon' },
  { irPath: '/events/aamchimumbaimarathon07062026-78755',                          ourSlugPart: 'aamchi' },
  { irPath: '/events/chatrapatishivajimaharajmarathonbandra-48241',                ourSlugPart: 'chatrapati' },
  { irPath: '/events/mumbaimonsoonmarathon-62356',                                 ourSlugPart: 'monsoon' },
];

async function getImageUrlFromPage(irPath: string): Promise<string | null> {
  const url = `https://indiarunning.com${irPath}`;
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return null;
  const html = await res.text();
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s);
  if (!m) return null;
  const data = JSON.parse(m[1]);
  const info = data?.props?.pageProps?.eventInfo;
  return info?.bannerImageUrl?.[0] ?? null;
}

async function fetchRawImage(cdnUrl: string): Promise<{ bytes: Buffer; contentType: string } | null> {
  const res = await fetch(cdnUrl, { headers: { 'User-Agent': UA, Accept: 'image/*,*/*' } });
  if (!res.ok) return null;
  const contentType = res.headers.get('content-type') ?? 'image/jpeg';
  // Note: IndiaRunning S3 has `Content-Encoding: base64` set as a metadata
  // mistake. The body IS the raw image bytes — do NOT base64-decode.
  const bytes = Buffer.from(await res.arrayBuffer());
  console.log(`  Raw bytes: ${bytes.length}, first 4: ${bytes.slice(0, 4).toString('hex')}`);
  return { bytes, contentType };
}

async function uploadToS3(bytes: Buffer, contentType: string, slug: string): Promise<string> {
  const ext = contentType.includes('png') ? 'png' : 'jpg';
  const key = `events/${slug}-${Date.now()}.${ext}`;
  const optimized = await sharp(bytes)
    .resize(1200, 900, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 85 })
    .toBuffer();
  await s3.send(new PutObjectCommand({
    Bucket: BUCKET, Key: key, Body: optimized, ContentType: 'image/jpeg',
  }));
  return `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`;
}

async function main() {
  console.log('Re-fixing IndiaRunning event images\n');

  for (const { irPath, ourSlugPart } of EVENT_SLUGS) {
    // Find the event in DB by slug substring
    const event = await prisma.event.findFirst({
      where: { slug: { contains: ourSlugPart } },
      select: { id: true, title: true, slug: true },
    });

    if (!event) {
      console.log(`[SKIP] No event found with slug containing "${ourSlugPart}"`);
      continue;
    }

    console.log(`Processing: "${event.title}" (slug: ${event.slug})`);

    // Re-scrape to get fresh CDN URL
    const cdnUrl = await getImageUrlFromPage(irPath);
    if (!cdnUrl) {
      console.log(`  [FAIL] Could not get CDN URL from IndiaRunning page\n`);
      continue;
    }
    console.log(`  CDN URL: ${cdnUrl}`);

    // Download correctly
    const result = await fetchRawImage(cdnUrl);
    if (!result) {
      console.log(`  [FAIL] Could not fetch image bytes\n`);
      continue;
    }

    const { bytes, contentType } = result;

    // Validate it's a real image (JPEG starts with ffd8, PNG with 89504e47)
    const magic = bytes.slice(0, 4).toString('hex');
    const isJpeg = magic.startsWith('ffd8');
    const isPng = magic.startsWith('8950');
    if (!isJpeg && !isPng) {
      console.log(`  [FAIL] Not a valid image (magic: ${magic}) — skipping\n`);
      continue;
    }

    // Upload to S3
    const s3Url = await uploadToS3(bytes, contentType, event.slug);
    await prisma.event.update({
      where: { id: event.id },
      data: { coverImage: s3Url, images: [s3Url] },
    });
    console.log(`  [OK] -> ${s3Url}\n`);

    await new Promise(r => setTimeout(r, 1200));
  }

  console.log('Done.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
