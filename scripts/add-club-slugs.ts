// Script to add slugs to existing clubs
import { prisma } from '../src/lib/prisma';
import slugify from 'slugify';

async function addSlugsToClubs() {
    const clubs = await prisma.club.findMany({
        where: {
            slug: null,
        },
    });

    console.log(`Found ${clubs.length} clubs without slugs`);

    for (const club of clubs) {
        const slug = slugify(club.name, { lower: true, strict: true });
        console.log(`Adding slug "${slug}" to club "${club.name}"`);

        await prisma.club.update({
            where: { id: club.id },
            data: { slug },
        });
    }

    console.log('Done!');
}

addSlugsToClubs()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
