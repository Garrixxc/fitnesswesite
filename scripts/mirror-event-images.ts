/**
 * Fetches cover images for scraped events that are hosted on external CDNs
 * (e.g. IndiaRunning's S3 with non-standard content-encoding: base64)
 * and re-uploads them to our own S3 bucket so they're always accessible.
 *
 * Usage: npx tsx scripts/mirror-event-images.ts
 * Add --dry-run to preview without uploading.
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
const DRY_RUN = process.argv.includes('--dry-run');
// Pass --force to re-process events that already point at our S3
const FORCE = process.argv.includes('--force');

// Only mirror images from these external CDN hostnames
const EXTERNAL_HOSTS = [
  'race-registration-cdn.indiarunning.com',
  'procamcalcuttacms.tinglabs.in',
  // Add more as needed
];
// Our own S3 bucket hostname — skip unless --force
const OWN_BUCKET_HOST = `${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com`;

function needsMirroring(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    if (hostname === OWN_BUCKET_HOST) return FORCE; // already ours
    return EXTERNAL_HOSTS.some(h => hostname === h || hostname.endsWith('.' + h));
  } catch {
    return false;
  }
}

async function fetchImageBytes(url: string): Promise<{ bytes: Buffer; contentType: string } | null> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, 'Accept': 'image/*,*/*' },
    });
    if (!res.ok) {
      console.warn(`  [WARN] HTTP ${res.status} for ${url}`);
      return null;
    }

    const contentType = res.headers.get('content-type') ?? 'image/jpeg';

    // IndiaRunning S3 objects have `Content-Encoding: base64` set as
    // a metadata mistake — the actual body bytes ARE the raw image (verified
    // by checking the JPEG magic bytes ffd8ff). Do NOT try to decode.
    const arrayBuffer = await res.arrayBuffer();
    const bytes = Buffer.from(arrayBuffer);

    return { bytes, contentType };
  } catch (err) {
    console.warn(`  [ERR] Fetch failed for ${url}: ${err}`);
    return null;
  }
}

async function uploadToS3(bytes: Buffer, contentType: string, slug: string): Promise<string> {
  const ext = contentType.includes('png') ? 'png' : contentType.includes('webp') ? 'webp' : 'jpg';
  const key = `events/${slug}-${Date.now()}.${ext}`;

  // Optimize with sharp before upload (resize to max 1200px wide, 85% quality)
  let optimized: Buffer;
  try {
    optimized = await sharp(bytes)
      .resize(1200, 900, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toBuffer();
  } catch {
    // If sharp fails (e.g. unusual format), upload raw bytes
    optimized = bytes;
  }

  await s3.send(new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: optimized,
    ContentType: 'image/jpeg',
  }));

  return `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`;
}

async function main() {
  console.log(`Mirror event images to S3${DRY_RUN ? ' [DRY RUN]' : ''}\n`);

  // Find all events with external cover images that need mirroring
  const events = await prisma.event.findMany({
    where: {
      coverImage: { not: null },
      status: 'PUBLISHED',
    },
    select: { id: true, title: true, slug: true, coverImage: true },
    orderBy: { startDate: 'asc' },
  });

  const toMirror = events.filter(e => e.coverImage && needsMirroring(e.coverImage));
  console.log(`Found ${toMirror.length} events with external CDN images to mirror.\n`);

  let success = 0;
  let failed = 0;

  for (const event of toMirror) {
    const url = event.coverImage!;
    console.log(`Processing: "${event.title}"`);
    console.log(`  Source: ${url}`);

    if (DRY_RUN) {
      console.log(`  [DRY RUN] Would mirror to S3\n`);
      continue;
    }

    const result = await fetchImageBytes(url);
    if (!result) {
      console.log(`  [FAIL] Could not fetch image\n`);
      failed++;
      continue;
    }

    const { bytes, contentType } = result;
    console.log(`  Fetched ${bytes.length} bytes (${contentType})`);

    try {
      const s3Url = await uploadToS3(bytes, contentType, event.slug);
      await prisma.event.update({
        where: { id: event.id },
        data: { coverImage: s3Url, images: [s3Url] },
      });
      console.log(`  [OK] Uploaded -> ${s3Url}\n`);
      success++;
    } catch (err) {
      console.error(`  [FAIL] Upload error: ${err}\n`);
      failed++;
    }

    // Polite delay
    await new Promise(r => setTimeout(r, 500));
  }

  console.log(`\nDone. Success: ${success}, Failed: ${failed}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
