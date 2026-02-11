
import { PrismaClient } from '@prisma/client';

async function test() {
    const prisma = new PrismaClient();
    try {
        console.log('Testing Prisma connection...');
        const userCount = await prisma.user.count();
        console.log('Prisma connection successful. User count:', userCount);

        const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
        console.log('Admin user found:', admin?.email || 'None');

        // Simulate the logic in POST /api/events
        console.log('Testing actual Event.create...');
        const testSlug = 'test-slug-' + Date.now();
        const event = await prisma.event.create({
            data: {
                slug: testSlug,
                title: 'Test Event',
                description: 'Test Description (min 5 chars)',
                sport: 'RUN',
                startDate: new Date(),
                location: 'Test Location',
                status: 'DRAFT',
                organizerId: admin?.id || 'clsqwe1234567890', // fallback to a potential cuid
            },
            select: { id: true, slug: true }
        });
        console.log('Event created successfully:', event.slug);

        console.log('Cleaning up test event...');
        await prisma.event.delete({ where: { id: event.id } });
        console.log('Cleanup successful.');

    } catch (err) {
        console.error('Diagnostic error:', err);
    } finally {
        await prisma.$disconnect();
    }
}

test();
