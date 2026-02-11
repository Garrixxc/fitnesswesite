import { prisma } from '../lib/prisma';

async function main() {
    try {
        const userCount = await prisma.user.count();
        const eventCount = await prisma.event.count();
        console.log(`Users: ${userCount}`);
        console.log(`Events: ${eventCount}`);
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
