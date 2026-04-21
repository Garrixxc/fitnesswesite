import { PrismaClient } from '../src/generated/client';
const p = new PrismaClient();

async function main() {
  const org = await p.user.findFirst({ where: { email: 'scraper@athletecult.in' } });
  if (!org) { console.log('No scraper organizer'); return; }

  const events = await p.event.findMany({
    where: { organizerId: org.id },
    select: { title: true, coverImage: true },
    orderBy: { startDate: 'asc' },
  });

  for (const e of events) {
    if (!e.coverImage) { console.log(`NO IMAGE: ${e.title}`); continue; }
    try {
      const res = await fetch(e.coverImage, { method: 'HEAD' });
      console.log(`[${res.status}] ${e.title}\n  -> ${e.coverImage}`);
    } catch (err) {
      console.log(`[ERR] ${e.title}: ${err}`);
    }
  }
}

main().catch(console.error).finally(() => p.$disconnect());
