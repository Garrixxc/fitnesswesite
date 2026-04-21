import { PrismaClient } from '../src/generated/client';
const p = new PrismaClient();

async function main() {
  const events = await p.event.findMany({
    where: { source: 'scraped', organizerName: null },
    select: { title: true, city: true, startDate: true, coverImage: true, status: true },
    orderBy: { startDate: 'asc' },
  });
  // Get events from the IndiaRunning scraper organizer
  const org = await p.user.findFirst({ where: { email: 'scraper@athletecult.in' } });
  if (!org) { console.log('No scraper organizer'); return; }
  const irEvents = await p.event.findMany({
    where: { organizerId: org.id },
    select: { title: true, city: true, startDate: true, coverImage: true, status: true },
    orderBy: { startDate: 'asc' },
  });
  console.log(`IndiaRunning events (${irEvents.length}):`);
  for (const e of irEvents) {
    console.log(`  - ${e.title} | ${e.city} | ${e.startDate.toDateString()} | img: ${e.coverImage ? 'YES' : 'NO'}`);
  }
}

main().catch(console.error).finally(() => p.$disconnect());
