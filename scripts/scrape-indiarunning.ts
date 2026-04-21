/**
 * Scrape real events from IndiaRunning.com and insert into the database.
 * The public API returns anonymised/mock data, so we scrape the SSR HTML
 * of each event page and extract __NEXT_DATA__ JSON instead.
 *
 * Usage: npx tsx scripts/scrape-indiarunning.ts
 */

import { PrismaClient, Sport, EventStatus, RegistrationType } from '../src/generated/client';

const prisma = new PrismaClient();

const ORIGIN = 'https://indiarunning.com';
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

// Slugs from the IndiaRunning sitemap — curated for quality (future dates, real events)
const EVENT_SLUGS = [
  '/events/mumbaifastmarathon-74404',
  '/events/7th_edition_gurugram_grand_half_marathon_2026_36780',
  '/events/shimlamashobramarathon2026-43698',
  '/events/hyderabad_city_slam__10k_summer_run_2026_60340',
  '/events/kharghar_half_marathon__run_for_education_49177',
  '/events/birla_opus_paints_celebrate_life_mysuru_hm__10k_run_48160',
  '/events/8th_edition_dwarka_half_marathon_2026_21331',
  '/events/chasegurugramhalfmarathon2026-23209',
  '/events/ranjangaon_marathon_2026_54798',
  '/events/aamchimumbaimarathon07062026-78755',
  '/events/chatrapatishivajimaharajmarathonbandra-48241',
  '/events/mumbaimonsoonmarathon-62356',
];

interface IREventInfo {
  id: number;
  slug: string;
  title: string;
  bannerImageUrl: string[];
  eventDate: string;
  location: {
    area?: string;
    city: string;
    line1?: string;
    state?: string;
    country?: string;
    pinCode?: string;
  };
  aboutRace?: { content: string }[];
  categories?: {
    title: string;
    price: { value: number; currency: string };
    type: string;
    sportName: string;
    startDate: string;
    endDate?: string;
    distance?: { distance: string; description: string };
  }[];
  website?: string | null;
}

async function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function htmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function mapSport(sportName: string): Sport {
  const s = sportName.toLowerCase();
  if (s.includes('cycling') || s.includes('cycle') || s.includes('bike')) return 'CYCLING';
  if (s.includes('triathlon') || s.includes('tri')) return 'TRIATHLON';
  if (s.includes('swim')) return 'SWIM';
  if (s.includes('trek') || s.includes('trail') || s.includes('hike')) return 'TREK';
  if (s.includes('walk') || s.includes('run') || s.includes('marathon')) return 'RUN';
  return 'RUN';
}

function parseDistanceKm(dist: string): number | null {
  const s = dist.toLowerCase().replace(/\s/g, '');
  if (s === '<5k' || s === 'less5k') return 3;
  if (s === '5k') return 5;
  if (s === '10k') return 10;
  if (s === 'hm' || s === '21k' || s === 'halfmarathon') return 21.1;
  if (s === 'm' || s === '42k' || s === 'marathon') return 42.2;
  if (s === 'u' || s === 'ultra') return 50;
  const km = parseFloat(s.replace('k', ''));
  return isNaN(km) ? null : km;
}

async function fetchEventPage(slug: string): Promise<IREventInfo | null> {
  const url = `${ORIGIN}${slug}`;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (!res.ok) {
      console.warn(`[WARN] ${slug}: HTTP ${res.status}`);
      return null;
    }
    const html = await res.text();
    const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([^<]+)<\/script>/);
    if (!match) {
      console.warn(`[WARN] ${slug}: no __NEXT_DATA__ found`);
      return null;
    }
    const json = JSON.parse(match[1]);
    const info = json?.props?.pageProps?.eventInfo as IREventInfo | undefined;
    if (!info || !info.title || !info.eventDate) {
      console.warn(`[WARN] ${slug}: missing eventInfo in __NEXT_DATA__`);
      return null;
    }
    return info;
  } catch (err) {
    console.error(`[ERROR] ${slug}:`, err);
    return null;
  }
}

async function upsertEvent(info: IREventInfo, organizerId: string) {
  const title = info.title.trim();
  const slug = slugify(title) + '-ir';
  const startDate = new Date(info.eventDate);

  // Skip past events
  if (startDate < new Date()) {
    console.log(`[SKIP] ${title} — event date is in the past (${info.eventDate})`);
    return;
  }

  const city = info.location?.city?.trim() || 'India';
  const state = info.location?.state?.trim();
  const venue = info.location?.area?.trim() || info.location?.line1?.trim();

  // Description from aboutRace HTML
  const descHtml = info.aboutRace?.[0]?.content || '';
  const description = descHtml ? htmlToText(descHtml) : `${title} — brought to you by IndiaRunning.`;

  // Cover image: use first banner image
  const coverImage = info.bannerImageUrl?.[0] || null;

  // Determine sport from categories
  const firstCat = info.categories?.[0];
  const sport: Sport = firstCat ? mapSport(firstCat.sportName) : 'RUN';

  // Registration URL
  const registrationUrl = `${ORIGIN}${info.slug ? '/events/' + info.slug : ''}`;

  // Tags from categories
  const tags: string[] = [];
  for (const cat of info.categories ?? []) {
    const d = cat.distance?.distance;
    if (d) tags.push(d.toLowerCase());
  }

  const eventData = {
    title,
    slug,
    description,
    sport,
    startDate,
    endDate: startDate,
    location: venue ? `${venue}, ${city}` : city,
    city,
    state: state || null,
    venue: venue || null,
    coverImage,
    images: coverImage ? [coverImage] : [],
    currency: 'INR',
    featured: false,
    status: 'PUBLISHED' as EventStatus,
    tags,
    source: 'scraped',
    registrationMode: 'EXTERNAL' as RegistrationType,
    externalRegistrationUrl: registrationUrl,
    organizerUrl: registrationUrl,
    scrapedFromUrl: registrationUrl,
    organizerId,
  };

  try {
    const existing = await prisma.event.findUnique({ where: { slug } });
    if (existing) {
      console.log(`[SKIP] "${title}" already exists (slug: ${slug})`);
      return;
    }

    const event = await prisma.event.create({ data: eventData });

    // Add registration type options from categories
    const regTypes = (info.categories ?? []).map(cat => ({
      eventId: event.id,
      name: cat.title,
      distanceKm: cat.distance ? parseDistanceKm(cat.distance.distance) || 0 : 0,
      price: cat.price?.value || 0,
      capacity: 500,
    }));

    if (regTypes.length > 0) {
      await prisma.registrationTypeOption.createMany({ data: regTypes, skipDuplicates: true });
    }

    console.log(`[OK] Created: "${title}" (${city}, ${startDate.toDateString()}) — ${regTypes.length} categories`);
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('Unique constraint')) {
      console.log(`[SKIP] "${title}" — slug conflict`);
    } else {
      console.error(`[ERROR] Failed to insert "${title}":`, err);
    }
  }
}

async function main() {
  console.log('Fetching IndiaRunning events...\n');

  // Get or create a placeholder organizer for scraped events
  let organizer = await prisma.user.findFirst({ where: { email: 'scraper@athletecult.in' } });
  if (!organizer) {
    organizer = await prisma.user.create({
      data: {
        email: 'scraper@athletecult.in',
        name: 'IndiaRunning',
        role: 'ORGANIZER',
        emailVerified: new Date(),
      },
    });
  }

  let success = 0;
  for (const slug of EVENT_SLUGS) {
    const info = await fetchEventPage(slug);
    if (info) {
      await upsertEvent(info, organizer.id);
      success++;
    }
    await sleep(1500); // polite crawl delay
  }

  console.log(`\nDone. Processed ${success}/${EVENT_SLUGS.length} events.`);
  await prisma.$disconnect();
}

main().catch(async err => {
  console.error(err);
  await prisma.$disconnect();
  process.exit(1);
});
