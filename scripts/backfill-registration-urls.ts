/**
 * Copy organizerUrl → externalRegistrationUrl for scraped IndiaRunning events
 * that were created without externalRegistrationUrl set.
 */
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { PrismaClient } from '../src/generated/client';
const p = new PrismaClient();

async function main() {
  const org = await p.user.findFirst({ where: { email: 'scraper@athletecult.in' } });
  if (!org) { console.log('No scraper organizer found'); return; }

  const events = await p.event.findMany({
    where: { organizerId: org.id, externalRegistrationUrl: null },
    select: { id: true, title: true, organizerUrl: true, scrapedFromUrl: true },
  });

  console.log(`Found ${events.length} events missing externalRegistrationUrl\n`);

  for (const e of events) {
    const url = e.organizerUrl || e.scrapedFromUrl;
    if (!url) { console.log(`[SKIP] ${e.title}: no URL available`); continue; }
    await p.event.update({
      where: { id: e.id },
      data: { externalRegistrationUrl: url },
    });
    console.log(`[OK] ${e.title} -> ${url}`);
  }
}

main().catch(console.error).finally(() => p.$disconnect());
