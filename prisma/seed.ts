import { PrismaClient, Sport, Role } from '@prisma/client';
import bcrypt from 'bcrypt';
import { seedTrainingPlans } from './seed-training';


const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@fitnessevents.com' },
    update: {},
    create: {
      email: 'admin@fitnessevents.com',
      name: 'Admin User',
      role: Role.ADMIN,
      passwordHash: adminPassword,
      emailVerified: new Date(),
    },
  });

  // Create organizer
  const organizerPassword = await bcrypt.hash('organizer123', 10);
  const organizer = await prisma.user.upsert({
    where: { email: 'organizer@fitnessevents.com' },
    update: {},
    create: {
      email: 'organizer@fitnessevents.com',
      name: 'Event Organizer',
      role: Role.ORGANIZER,
      passwordHash: organizerPassword,
      emailVerified: new Date(),
    },
  });

  console.log('✅ Created users');

  // Sample events
  const events = [
    {
      title: 'Mumbai Marathon 2026',
      slug: 'mumbai-marathon-2026',
      description: `Join India's most iconic marathon! The Mumbai Marathon is a celebration of fitness, determination, and community spirit. Run through the heart of Mumbai, from the iconic Gateway of India to the scenic Marine Drive.

**Event Highlights:**
- AIMS certified course
- Live music and entertainment
- Professional timing chips
- Finisher medals for all
- Post-race refreshments
- Medical support throughout

**Route:** Gateway of India → Marine Drive → Bandra-Worli Sea Link → Finish at Azad Maidan`,
      sport: Sport.RUN,
      startDate: new Date('2026-03-15T06:00:00'),
      endDate: new Date('2026-03-15T12:00:00'),
      registrationDeadline: new Date('2026-03-01T23:59:59'),
      location: 'Gateway of India, Mumbai',
      city: 'Mumbai',
      state: 'Maharashtra',
      venue: 'Gateway of India',
      coverImage: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=800',
      images: [
        'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=800',
        'https://images.unsplash.com/photo-1513593771513-7b58b6c4af38?w=800',
      ],
      currency: 'INR',
      capacity: 10000,
      featured: true,
      published: true,
      tags: ['marathon', 'timed', 'certified', 'beginner-friendly'],
      rating: 4.8,
      reviewCount: 245,
      organizerId: organizer.id,
      organizerName: 'Mumbai Runners Club',
      organizerEmail: 'info@mumbairunners.com',
      organizerPhone: '+91 98765 43210',
    },
    {
      title: 'Bangalore Cycling Challenge',
      slug: 'bangalore-cycling-challenge',
      description: `Experience the thrill of cycling through Bangalore's scenic routes! This challenge is perfect for cycling enthusiasts of all levels.

**Event Highlights:**
- Professionally marked routes
- Hydration stations every 10km
- Mechanical support vehicles
- Finisher certificates
- Breakfast and refreshments

**Route:** Cubbon Park → Nandi Hills → Back to Cubbon Park`,
      sport: Sport.CYCLING,
      startDate: new Date('2026-04-20T05:30:00'),
      endDate: new Date('2026-04-20T14:00:00'),
      registrationDeadline: new Date('2026-04-10T23:59:59'),
      location: 'Cubbon Park, Bangalore',
      city: 'Bangalore',
      state: 'Karnataka',
      venue: 'Cubbon Park',
      coverImage: 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=800',
      images: [
        'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=800',
      ],
      currency: 'INR',
      capacity: 500,
      featured: true,
      published: true,
      tags: ['cycling', 'scenic', 'intermediate'],
      rating: 4.6,
      reviewCount: 89,
      organizerId: organizer.id,
      organizerName: 'Bangalore Cycling Club',
      organizerEmail: 'info@bangalorecycling.com',
      organizerPhone: '+91 98765 43211',
    },
    {
      title: 'Goa Triathlon Championship',
      slug: 'goa-triathlon-championship',
      description: `Test your limits at India's premier triathlon event! Swim, bike, and run through the beautiful landscapes of Goa.

**Event Highlights:**
- Olympic distance triathlon
- Scenic coastal route
- Professional timing and tracking
- Medical support throughout
- Post-race party at the beach

**Distances:**
- Swim: 1.5km
- Bike: 40km
- Run: 10km`,
      sport: Sport.TRIATHLON,
      startDate: new Date('2026-05-10T06:00:00'),
      endDate: new Date('2026-05-10T14:00:00'),
      registrationDeadline: new Date('2026-04-25T23:59:59'),
      location: 'Miramar Beach, Goa',
      city: 'Panaji',
      state: 'Goa',
      venue: 'Miramar Beach',
      coverImage: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800',
      images: [
        'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800',
      ],
      currency: 'INR',
      capacity: 300,
      featured: true,
      published: true,
      tags: ['triathlon', 'olympic-distance', 'advanced', 'coastal'],
      rating: 4.9,
      reviewCount: 156,
      organizerId: organizer.id,
      organizerName: 'Goa Triathlon Association',
      organizerEmail: 'info@goatriathlon.com',
      organizerPhone: '+91 98765 43212',
    },
    {
      title: 'Delhi Half Marathon',
      slug: 'delhi-half-marathon',
      description: `Run through the capital's historic landmarks! The Delhi Half Marathon offers a unique blend of heritage and fitness.

**Event Highlights:**
- AIMS certified course
- Run past India Gate, Red Fort, and more
- Professional timing
- Finisher medals
- Live entertainment

**Route:** India Gate → Rajpath → Connaught Place → Finish at Jawaharlal Nehru Stadium`,
      sport: Sport.RUN,
      startDate: new Date('2026-02-28T06:30:00'),
      endDate: new Date('2026-02-28T11:00:00'),
      registrationDeadline: new Date('2026-02-15T23:59:59'),
      location: 'India Gate, New Delhi',
      city: 'New Delhi',
      state: 'Delhi',
      venue: 'India Gate',
      coverImage: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800',
      images: [
        'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800',
      ],
      currency: 'INR',
      capacity: 5000,
      featured: false,
      published: true,
      tags: ['half-marathon', 'heritage', 'timed'],
      rating: 4.7,
      reviewCount: 198,
      organizerId: organizer.id,
      organizerName: 'Delhi Runners',
      organizerEmail: 'info@delhirunners.com',
      organizerPhone: '+91 98765 43213',
    },
  ];

  // Create events with registration types
  for (const eventData of events) {
    const event = await prisma.event.upsert({
      where: { slug: eventData.slug },
      update: {},
      create: eventData,
    });

    // Add registration types based on sport
    if (eventData.sport === Sport.RUN) {
      await prisma.registrationTypeOption.createMany({
        data: [
          {
            eventId: event.id,
            name: '5K Run',
            distanceKm: 5,
            price: 500,
            capacity: 2000,
          },
          {
            eventId: event.id,
            name: '10K Run',
            distanceKm: 10,
            price: 800,
            capacity: 3000,
          },
          {
            eventId: event.id,
            name: 'Half Marathon (21K)',
            distanceKm: 21.1,
            price: 1200,
            capacity: 2000,
          },
          {
            eventId: event.id,
            name: 'Full Marathon (42K)',
            distanceKm: 42.2,
            price: 1800,
            capacity: 1000,
          },
        ],
        skipDuplicates: true,
      });
    } else if (eventData.sport === Sport.CYCLING) {
      await prisma.registrationTypeOption.createMany({
        data: [
          {
            eventId: event.id,
            name: '30K Ride',
            distanceKm: 30,
            price: 600,
            capacity: 200,
          },
          {
            eventId: event.id,
            name: '60K Ride',
            distanceKm: 60,
            price: 900,
            capacity: 200,
          },
          {
            eventId: event.id,
            name: '100K Ride',
            distanceKm: 100,
            price: 1200,
            capacity: 100,
          },
        ],
        skipDuplicates: true,
      });
    } else if (eventData.sport === Sport.TRIATHLON) {
      await prisma.registrationTypeOption.createMany({
        data: [
          {
            eventId: event.id,
            name: 'Sprint Distance',
            distanceKm: 25.5,
            price: 2000,
            capacity: 150,
          },
          {
            eventId: event.id,
            name: 'Olympic Distance',
            distanceKm: 51.5,
            price: 3000,
            capacity: 150,
          },
        ],
        skipDuplicates: true,
      });
    }

    console.log(`✅ Created event: ${eventData.title}`);
  }

  // Seed training plans
  await seedTrainingPlans();

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
