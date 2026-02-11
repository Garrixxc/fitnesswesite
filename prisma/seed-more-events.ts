import { PrismaClient, Sport } from '../src/generated/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding more diverse events...');

    // Get the organizer
    const organizer = await prisma.user.findFirst({
        where: { role: 'ORGANIZER' },
    });

    if (!organizer) {
        console.error('❌ Run the main seed script first to create an organizer.');
        return;
    }

    const moreEvents = [
        {
            title: 'Chennai Coast 10K',
            slug: 'chennai-coast-10k',
            description: 'A beautiful beach-side run along the Marina Coast in Chennai. Perfect for morning fitness enthusiasts.',
            sport: Sport.RUN,
            startDate: new Date('2026-02-15T06:00:00'),
            endDate: new Date('2026-02-15T09:00:00'),
            registrationDeadline: new Date('2026-02-10T23:59:59'),
            location: 'Marina Beach, Chennai',
            city: 'Chennai',
            state: 'Tamil Nadu',
            venue: 'Marina Beach',
            coverImage: 'https://images.unsplash.com/photo-1594882645126-14020914d58d?w=800',
            currency: 'INR',
            capacity: 1000,
            featured: false,
            published: true,
            tags: ['beach-run', '10K', 'scenic'],
            organizerId: organizer.id,
            organizerName: 'Chennai Runners',
        },
        {
            title: 'Pune Heritage Cycle Ride',
            slug: 'pune-heritage-cycle-ride',
            description: 'Explore the historic wadas and monuments of Pune on two wheels. A slow-paced heritage tour for all ages.',
            sport: Sport.CYCLING,
            startDate: new Date('2026-02-22T07:00:00'),
            endDate: new Date('2026-02-22T12:00:00'),
            registrationDeadline: new Date('2026-02-20T23:59:59'),
            location: 'Shaniwar Wada, Pune',
            city: 'Pune',
            state: 'Maharashtra',
            venue: 'Shaniwar Wada',
            coverImage: 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=800',
            currency: 'INR',
            capacity: 300,
            featured: false,
            published: true,
            tags: ['cycling', 'heritage', 'family-friendly'],
            organizerId: organizer.id,
            organizerName: 'Pune Cyclists',
        },
        {
            title: 'Himalayan Trail Run - Manali',
            slug: 'himalayan-trail-run-manali',
            description: 'Test your endurance with this high-altitude trail run in the heart of the Himalayas. Breath-taking views guaranteed.',
            sport: Sport.RUN,
            startDate: new Date('2026-04-05T08:00:00'),
            endDate: new Date('2026-04-05T16:00:00'),
            registrationDeadline: new Date('2026-03-25T23:59:59'),
            location: 'Mall Road, Manali',
            city: 'Manali',
            state: 'Himachal Pradesh',
            venue: 'Solang Valley',
            coverImage: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800',
            currency: 'INR',
            capacity: 200,
            featured: true,
            published: true,
            tags: ['trail-run', 'high-altitude', 'mountain'],
            organizerId: organizer.id,
            organizerName: 'Himalayan Explorers',
        },
        {
            title: 'Lonavala Monsoon Half Marathon',
            slug: 'lonavala-monsoon-half-marathon',
            description: 'Run through the clouds in this scenic monsoon marathon in Lonavala. Waterfalls and greenery everywhere!',
            sport: Sport.RUN,
            startDate: new Date('2026-07-12T06:30:00'),
            endDate: new Date('2026-07-12T11:00:00'),
            registrationDeadline: new Date('2026-06-30T23:59:59'),
            location: 'Lonavala Lake, Lonavala',
            city: 'Lonavala',
            state: 'Maharashtra',
            venue: 'Lonavala Lake',
            coverImage: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800',
            currency: 'INR',
            capacity: 2000,
            featured: true,
            published: true,
            tags: ['monsoon', 'marathon', 'scenic'],
            organizerId: organizer.id,
            organizerName: 'Sahyadri Runners',
        },
        {
            title: 'Hyderabad Night Cycle',
            slug: 'hyderabad-night-cycle',
            description: 'Experience Hyderabad like never before under the city lights. A safe and fun night cycling event around Hussain Sagar.',
            sport: Sport.CYCLING,
            startDate: new Date('2026-03-28T21:00:00'),
            endDate: new Date('2026-03-29T01:00:00'),
            registrationDeadline: new Date('2026-03-25T23:59:59'),
            location: 'Hussain Sagar, Hyderabad',
            city: 'Hyderabad',
            state: 'Telangana',
            venue: 'Necklace Road',
            coverImage: 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=800',
            currency: 'INR',
            capacity: 500,
            featured: false,
            published: true,
            tags: ['cycling', 'night-ride', 'fun'],
            organizerId: organizer.id,
            organizerName: 'Hyd Cyclists Club',
        },
        {
            title: 'Kochi Swimathon 2026',
            slug: 'kochi-swimathon-2026',
            description: 'An open-water swimming event in the backwaters of Kochi. Compete in 1k, 2k, or 5k distances.',
            sport: Sport.SWIM,
            startDate: new Date('2026-03-08T07:00:00'),
            endDate: new Date('2026-03-08T11:00:00'),
            registrationDeadline: new Date('2026-03-01T23:59:59'),
            location: 'Fort Kochi, Kochi',
            city: 'Kochi',
            state: 'Kerala',
            venue: 'Backwaters',
            coverImage: 'https://images.unsplash.com/photo-1519315901367-f34ff9154487?w=800',
            currency: 'INR',
            capacity: 150,
            featured: false,
            published: true,
            tags: ['swimming', 'open-water', 'backwaters'],
            organizerId: organizer.id,
            organizerName: 'Kerala Swimmers',
        }
    ];

    for (const eventData of moreEvents) {
        const event = await prisma.event.upsert({
            where: { slug: eventData.slug },
            update: {},
            create: eventData,
        });

        // Add generic registration types
        await prisma.registrationTypeOption.createMany({
            data: [
                {
                    eventId: event.id,
                    name: 'Basic Registration',
                    distanceKm: 0,
                    price: 499,
                    capacity: eventData.capacity,
                },
            ],
            skipDuplicates: true,
        });

        console.log(`✅ Created event: ${eventData.title}`);
    }

    console.log('🎉 Extended seeding complete!');
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
