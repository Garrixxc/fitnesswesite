/**
 * seed-upcoming-events-2026.ts
 * Adds verified upcoming sporting events for April–July 2026.
 * Run with:
 *   DATABASE_URL="..." DIRECT_URL="..." node_modules/.bin/tsx prisma/seed-upcoming-events-2026.ts
 */

import { PrismaClient, Sport, EventStatus, RegistrationType } from '../src/generated/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding upcoming sporting events for 2026...');

  // Use the organizer account created by the main seed
  const organizer = await prisma.user.findFirst({
    where: { role: 'ORGANIZER' },
  });

  if (!organizer) {
    console.error('No ORGANIZER user found. Run the main seed script first.');
    process.exit(1);
  }

  const events = [
    // ── 1. Mumbai Fast Marathon – April 19, 2026 ────────────────────────────
    {
      title: 'Mumbai Fast Marathon 2026',
      slug: 'mumbai-fast-marathon-2026',
      description: `Run along Mumbai's iconic Eastern Expressway — a flat, fast, and timed course perfect for personal bests. The Mumbai Fast Marathon offers professionally chip-timed distances for all levels, complete with hydration stations, medical support, finisher medals, and post-race refreshments. With the Eastern Expressway providing a traffic-free, scenic corridor, this is one of the most runner-friendly events in Mumbai's calendar.`,
      sport: Sport.RUN,
      startDate: new Date('2026-04-19T06:00:00+05:30'),
      endDate: new Date('2026-04-19T11:00:00+05:30'),
      registrationDeadline: new Date('2026-04-15T23:59:59+05:30'),
      location: 'Godrej Creekside Colony, Eastern Expressway, Mumbai',
      city: 'Mumbai',
      state: 'Maharashtra',
      venue: 'Eastern Expressway Highway',
      currency: 'INR',
      capacity: 3000,
      featured: true,
      status: EventStatus.PUBLISHED,
      tags: ['marathon', 'half-marathon', '10K', '5K', 'timed', 'flat-course', 'chip-timed'],
      organizerId: organizer.id,
      organizerName: 'Mumbai Fast Marathon',
      externalRegistrationUrl: 'https://www.indiarunning.com/events/mumbaifastmarathon-74404',
      registrationMode: RegistrationType.EXTERNAL,
    },

    // ── 2. TCS World 10K Bengaluru – April 26, 2026 ─────────────────────────
    {
      title: 'TCS World 10K Bengaluru 2026',
      slug: 'tcs-world-10k-bengaluru-2026',
      description: `One of Asia's most prestigious road races, the TCS World 10K Bengaluru returns for its annual edition with elite international athletes and thousands of amateur runners. Held at the RSI Cricket Ground, the event features a World 10K for national and international elites, an Open 10K for amateur runners, a 5.7 km Majja Run for fun participants, and a 4.2 km Senior Citizens' Run. The AIMS-certified course winds through the heart of Bengaluru and is one of the fastest 10K routes in India.`,
      sport: Sport.RUN,
      startDate: new Date('2026-04-26T06:00:00+05:30'),
      endDate: new Date('2026-04-26T11:00:00+05:30'),
      registrationDeadline: new Date('2026-03-20T23:59:59+05:30'),
      location: 'RSI Cricket Ground, Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      venue: 'RSI Cricket Ground',
      currency: 'INR',
      capacity: 25000,
      featured: true,
      status: EventStatus.PUBLISHED,
      tags: ['10K', 'elite', 'AIMS-certified', 'world-race', 'fun-run', 'senior'],
      organizerId: organizer.id,
      organizerName: 'Procam International',
      externalRegistrationUrl: 'https://tcsworld10k.procam.in/',
      registrationMode: RegistrationType.EXTERNAL,
    },

    // ── 3. Lohpurush Sprint Duathlon – May 10, 2026 ─────────────────────────
    {
      title: 'Lohpurush Sprint Duathlon 2026',
      slug: 'lohpurush-sprint-duathlon-2026',
      description: `The Lohpurush Sprint Duathlon in Kolhapur is a multisport challenge combining running and cycling in a scenic western Maharashtra setting. Ideal for athletes looking to get into multisport racing without the swim leg, this event is welcoming to first-time duathletes and experienced competitors alike. The course features Kolhapur's rolling terrain and is a great stepping stone toward triathlon.`,
      sport: Sport.TRIATHLON,
      startDate: new Date('2026-05-10T06:30:00+05:30'),
      endDate: new Date('2026-05-10T12:00:00+05:30'),
      registrationDeadline: new Date('2026-05-01T23:59:59+05:30'),
      location: 'Kolhapur, Maharashtra',
      city: 'Kolhapur',
      state: 'Maharashtra',
      venue: 'Kolhapur',
      currency: 'INR',
      capacity: 400,
      featured: false,
      status: EventStatus.PUBLISHED,
      tags: ['duathlon', 'cycling', 'run', 'sprint', 'multisport', 'beginner-friendly'],
      organizerId: organizer.id,
      organizerName: 'Lohpurush Sports',
      externalRegistrationUrl: 'https://www.nextlap.in/triathlon-calendar',
      registrationMode: RegistrationType.EXTERNAL,
    },

    // ── 4. The Great Mawla Ghaati Ultra – June 5–7, 2026 ────────────────────
    {
      title: 'The Great Mawla Ghaati Ultra 2026',
      slug: 'great-mawla-ghaati-ultra-2026',
      description: `A premier UTMB World Series Qualifier and ITRA National League trail ultra set in the lush Sahyadri forests near Bhor, Pune. The Great Mawla Ghaati Ultra is a 100% self-supported mountain race across multiple distances, featuring significant elevation gain through teakwood forests and Western Ghat ridgelines. Categories range from 25 km to 100 km, making it one of western India's most comprehensive trail ultra events. UTMB stone points are awarded, making this a top qualifier for international mountain races.`,
      sport: Sport.TREK,
      startDate: new Date('2026-06-05T05:00:00+05:30'),
      endDate: new Date('2026-06-07T18:00:00+05:30'),
      registrationDeadline: new Date('2026-05-25T23:59:59+05:30'),
      location: 'Teakwood Forest Resort, Bhor, Pune',
      city: 'Pune',
      state: 'Maharashtra',
      venue: 'Teakwood Forest Resort, Malegaon-Salawade Road, Bhor',
      currency: 'INR',
      capacity: 500,
      featured: true,
      status: EventStatus.PUBLISHED,
      tags: ['trail-run', 'ultra', 'UTMB-qualifier', 'mountain', 'Sahyadri', 'self-supported', 'ITRA'],
      organizerId: organizer.id,
      organizerName: 'The Jumping Gorilla',
      externalRegistrationUrl: 'https://thejumpinggorilla.com/the-great-mawla-ghaati-ultra-2026/',
      registrationMode: RegistrationType.EXTERNAL,
    },

    // ── 5. Lonavala Varsha Marathon (The Fog Run) – July 12, 2026 ───────────
    {
      title: 'Lonavala Varsha Marathon 2026 – The Fog Run',
      slug: 'lonavala-varsha-marathon-2026',
      description: `The 7th edition of the beloved monsoon run in the misty Sahyadri hills. The Lonavala Varsha Marathon, known as The Fog Run, takes runners through clouds, winding ghats, waterfalls, and lush green valleys from Tiger Point, Lonavala. With over 3,000 runners expected and distances ranging from 5 km to 42 km, this is one of India's most atmospheric and celebrated monsoon running experiences. Perfect for runners seeking a scenic challenge amidst the Western Ghats monsoon magic.`,
      sport: Sport.RUN,
      startDate: new Date('2026-07-12T06:30:00+05:30'),
      endDate: new Date('2026-07-12T13:00:00+05:30'),
      registrationDeadline: new Date('2026-06-30T23:59:59+05:30'),
      location: 'Tiger Point, Lonavala, Maharashtra',
      city: 'Lonavala',
      state: 'Maharashtra',
      venue: 'Tiger Point',
      currency: 'INR',
      capacity: 3500,
      featured: true,
      status: EventStatus.PUBLISHED,
      tags: ['monsoon-run', 'marathon', 'half-marathon', 'fog', 'scenic', 'Sahyadri', 'beginner-friendly'],
      organizerId: organizer.id,
      organizerName: 'United Sports & Adventures',
      externalRegistrationUrl: 'https://www.indiarunning.com/events/lonavala_varsha_marathon_67808',
      registrationMode: RegistrationType.EXTERNAL,
    },
  ];

  // Registration type options per event
  const registrationTypesBySlug: Record<string, { name: string; distanceKm?: number; price: number; capacity?: number }[]> = {
    'mumbai-fast-marathon-2026': [
      { name: '5K Timed Run', distanceKm: 5, price: 1050, capacity: 1000 },
      { name: '10K Timed Run', distanceKm: 10, price: 1250, capacity: 1500 },
      { name: 'Half Marathon (21K)', distanceKm: 21.1, price: 1290, capacity: 500 },
    ],
    'tcs-world-10k-bengaluru-2026': [
      { name: 'Open 10K', distanceKm: 10, price: 0, capacity: 20000 },
      { name: 'Majja Run (5.7K)', distanceKm: 5.7, price: 0, capacity: 5000 },
      { name: 'Senior Citizens Run (4.2K)', distanceKm: 4.2, price: 0, capacity: 2000 },
    ],
    'lohpurush-sprint-duathlon-2026': [
      { name: 'Sprint Duathlon', distanceKm: 0, price: 1500, capacity: 400 },
    ],
    'great-mawla-ghaati-ultra-2026': [
      { name: '25K Trail', distanceKm: 25, price: 2500, capacity: 150 },
      { name: '50K Ultra', distanceKm: 50, price: 3500, capacity: 150 },
      { name: '75K Ultra', distanceKm: 75, price: 4500, capacity: 100 },
      { name: '100K Ultra', distanceKm: 100, price: 5500, capacity: 100 },
    ],
    'lonavala-varsha-marathon-2026': [
      { name: '5K Run', distanceKm: 5, price: 699, capacity: 1000 },
      { name: '10K Run', distanceKm: 10, price: 899, capacity: 1000 },
      { name: 'Half Marathon (21K)', distanceKm: 21.1, price: 1199, capacity: 800 },
      { name: 'Full Marathon (42K)', distanceKm: 42.2, price: 1699, capacity: 500 },
    ],
  };

  let addedCount = 0;
  let skippedCount = 0;

  for (const eventData of events) {
    const existing = await prisma.event.findUnique({ where: { slug: eventData.slug } });

    if (existing) {
      console.log(`  SKIP (already exists): ${eventData.title}`);
      skippedCount++;
      continue;
    }

    const event = await prisma.event.create({ data: eventData });

    const regTypes = registrationTypesBySlug[eventData.slug];
    if (regTypes?.length) {
      await prisma.registrationTypeOption.createMany({
        data: regTypes.map((rt) => ({ eventId: event.id, ...rt })),
        skipDuplicates: true,
      });
    }

    console.log(`  ADDED: ${eventData.title} [${event.id}]`);
    addedCount++;
  }

  console.log(`\nDone. Added: ${addedCount}  |  Skipped (duplicates): ${skippedCount}`);
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
