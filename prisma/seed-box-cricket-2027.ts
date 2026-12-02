// prisma/seed-box-cricket-2027.ts
// Creates the Box Cricket auction-league event as a DRAFT. Safe to re-run (upserts by slug).
// Run: npx tsx prisma/seed-box-cricket-2027.ts
// Then finish in Admin → Events → Edit: entry fee, UPI ID, cover poster, deadline → Publish.

import { PrismaClient } from '../src/generated/client';

const prisma = new PrismaClient();

const SLUG = 'box-cricket-auction-league-borivali-2027';

const description = `A box cricket tournament with a full auction-league format — register as a player, get picked by a team owner at the auction, and play for the trophy on match day.

How it works

1. Player registration — Register on AthleteCult, fill in your player profile (role, batting/bowling style, photo) and pay the entry fee via UPI. Your spot is confirmed once your payment is verified.

2. Team owners revealed — 4–5 team owners will be announced on this page before the auction.

3. Player auction — Owners bid for registered players using a points system. Your photo and player profile are shown on screen when you come up.

4. Teams finalised — Squads are published here after the auction.

5. Match day — 26 January at Navjivan Society, Borivali East. Matches will be streamed live on YouTube.

6. Prize distribution — Later in the evening, same day.

Venue: Navjivan Society, Borivali East, Mumbai 400066.`;

async function main() {
  // 26 Jan 2027, 8:00 AM IST (= 02:30 UTC). Update the time in admin once fixed.
  const startDate = new Date('2027-01-26T02:30:00.000Z');
  const endDate = new Date('2027-01-26T15:30:00.000Z'); // ~9 PM IST, after prize distribution

  const data = {
    title: 'Box Cricket Auction League — Borivali East',
    description,
    sport: 'CRICKET' as const,
    startDate,
    endDate,
    registrationDeadline: new Date('2027-01-15T18:29:00.000Z'), // placeholder: 15 Jan 2027, 11:59 PM IST
    location: 'Navjivan Society, Borivali East',
    venue: 'Navjivan Society, Borivali East, Mumbai 400066',
    city: 'Mumbai',
    state: 'Maharashtra',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Navjivan+Society+Borivali+East+Mumbai+400066',
    registrationMode: 'INTERNAL' as const,
    status: 'DRAFT' as const,
    source: 'manual' as const,
    tags: ['Box Cricket', 'Auction League'],
    organizerName: 'AthleteCult',
  };

  const event = await prisma.event.upsert({
    where: { slug: SLUG },
    update: {}, // never overwrite edits made in admin
    create: {
      ...data,
      slug: SLUG,
      // Placeholder fee — set the real amount in admin before publishing.
      registrationTypes: { create: [{ name: 'Player Registration', price: 500 }] },
    },
  });

  console.log(`Event ready (status ${event.status}): /events/${event.slug}  id=${event.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
