import { PrismaClient } from '../src/generated/client';
const p = new PrismaClient();

async function main() {
  const ev = await p.event.findFirst({
    where: { title: { contains: 'Tata Steel', mode: 'insensitive' } },
    select: { id: true, title: true, slug: true, coverImage: true },
  });
  console.log('Found event:', JSON.stringify(ev, null, 2));

  if (!ev) {
    console.log('Event not found!');
    return;
  }

  // Tata Steel World 25K Kolkata — official banner from the Procam CMS
  const correctImage = 'https://procamcalcuttacms.tinglabs.in/uploads/Date_Reveal_35774f806b.png';

  const updated = await p.event.update({
    where: { id: ev.id },
    data: {
      coverImage: correctImage,
      images: [correctImage],
    },
  });

  console.log(`Updated coverImage for "${updated.title}"`);
}

main().catch(console.error).finally(() => p.$disconnect());
