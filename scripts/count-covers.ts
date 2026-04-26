import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { PrismaClient } from '../src/generated/client';
const db = new PrismaClient();
(async () => {
  const total              = await db.event.count({ where: { source: 'scraped' } });
  const withCover          = await db.event.count({ where: { source: 'scraped', coverImage: { not: null } } });
  const onS3               = await db.event.count({ where: { source: 'scraped', coverImage: { contains: 'fitnesshub-uploads' } } });
  const published          = await db.event.count({ where: { status: 'PUBLISHED' } });
  const publishedWithCover = await db.event.count({ where: { status: 'PUBLISHED', coverImage: { not: null } } });
  const bySport            = await db.event.groupBy({ by: ['sport'], _count: true, where: { coverImage: { not: null } } });
  console.log(JSON.stringify({ total, withCover, onS3, published, publishedWithCover, bySport }, null, 2));
  await db.$disconnect();
})();
