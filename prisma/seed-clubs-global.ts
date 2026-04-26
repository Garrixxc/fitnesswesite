/**
 * Seeds a small, hand-picked set of internationally recognised running and
 * cycling crews. All info is verifiable on each club's own channels — no
 * fake stats, no scraped photos. Cover images are intentionally null;
 * admin can upload real photos via /admin/clubs.
 *
 * Run:  npx tsx prisma/seed-clubs-global.ts
 */
import { PrismaClient, Sport, ClubType, DataQualityStatus } from '../src/generated/client';

const db = new PrismaClient();

type GlobalClubInput = {
    slug: string;
    name: string;
    tagline: string;
    description: string;
    city: string;
    state?: string;
    country: string;
    primarySport: Sport;
    clubType: ClubType;
    website?: string;
    instagram?: string;
    facebook?: string;
    strava?: string;
    sourceUrls: string[];
};

const CLUBS: GlobalClubInput[] = [
    {
        slug: 'november-project',
        name: 'November Project',
        tagline: 'Free fitness, before sunrise.',
        description:
            'Founded in November 2011 by two former Northeastern University rowers, Brogan Graham and Bojan Mandaric, November Project is a free outdoor fitness movement that meets year-round, regardless of weather. From its origins on the steps of Harvard Stadium in Boston, it has grown into a global community with chapters in dozens of cities across North America, Europe, and beyond. The workouts are open to anyone, no membership or fee required — only the commitment to show up.',
        city: 'Boston',
        state: 'Massachusetts',
        country: 'USA',
        primarySport: Sport.RUN,
        clubType: ClubType.COMMUNITY,
        website: 'https://november-project.com',
        instagram: 'https://www.instagram.com/november_project',
        facebook: 'https://www.facebook.com/novemberproject',
        sourceUrls: ['https://november-project.com', 'https://en.wikipedia.org/wiki/November_Project'],
    },
    {
        slug: 'bridge-runners',
        name: 'Bridge Runners',
        tagline: 'NYC, since 2004.',
        description:
            'Bridge Runners is one of New York City\'s original running crews, founded in 2004 by Cedric Hernandez and a small group of friends who met to run across the Williamsburg Bridge. Two decades on, it remains a fixture of the NYC running scene — gathering at the Lower East Side every Wednesday night for a city-spanning route. Bridge Runners helped define the modern urban running crew movement that now stretches from London to Seoul.',
        city: 'New York',
        state: 'New York',
        country: 'USA',
        primarySport: Sport.RUN,
        clubType: ClubType.COMMUNITY,
        instagram: 'https://www.instagram.com/bridgerunners',
        sourceUrls: ['https://www.instagram.com/bridgerunners'],
    },
    {
        slug: 'run-dem-crew',
        name: 'Run Dem Crew',
        tagline: 'Run hard. Live freely.',
        description:
            'Founded in 2007 by poet and DJ Charlie Dark in East London, Run Dem Crew is a creatively-led running collective built around the city\'s music, art, and youth culture. The crew meets every Tuesday night and welcomes runners of every speed across multiple pace groups. Run Dem has been credited with helping spark the global "running crew" movement and has hosted runners visiting from sister crews around the world.',
        city: 'London',
        country: 'UK',
        primarySport: Sport.RUN,
        clubType: ClubType.COMMUNITY,
        website: 'https://www.rundemcrew.com',
        instagram: 'https://www.instagram.com/rundemcrew',
        sourceUrls: ['https://www.rundemcrew.com', 'https://www.instagram.com/rundemcrew'],
    },
    {
        slug: 'midnight-runners',
        name: 'Midnight Runners',
        tagline: 'Run. Lift. Repeat. Together.',
        description:
            'Midnight Runners began in London in 2015 as a group of friends mixing running with bodyweight strength stops along the route, all set to a portable boombox. It has since grown into a global community with active chapters in cities including London, Berlin, Paris, New York, San Francisco, Hong Kong, and Sydney. Workouts are free, beginner-friendly, and run by a network of volunteer captains.',
        city: 'London',
        country: 'UK',
        primarySport: Sport.RUN,
        clubType: ClubType.COMMUNITY,
        website: 'https://www.midnight-runners.com',
        instagram: 'https://www.instagram.com/midnightrunners',
        sourceUrls: ['https://www.midnight-runners.com'],
    },
    {
        slug: 'tracksmith-hare-ac',
        name: 'Tracksmith Hare AC',
        tagline: 'A track club for the rest of us.',
        description:
            'Hare Athletic Club is the open-membership running community organised by Boston-based running brand Tracksmith. The club hosts weekly track workouts at the Trustees Field, group long runs from the Tracksmith Trackhouse on Newbury Street, and seasonal time trials. While anchored in Boston, Hare AC welcomes visiting runners and supports satellite events in cities Tracksmith pops up in.',
        city: 'Boston',
        state: 'Massachusetts',
        country: 'USA',
        primarySport: Sport.RUN,
        clubType: ClubType.COMMUNITY,
        website: 'https://www.tracksmith.com',
        instagram: 'https://www.instagram.com/tracksmith',
        sourceUrls: ['https://www.tracksmith.com'],
    },
    {
        slug: 'rapha-cycling-club',
        name: 'Rapha Cycling Club',
        tagline: 'Ride together. See the world.',
        description:
            'The Rapha Cycling Club (RCC) is a global membership community for road cyclists, organised around the brand\'s clubhouses in cities including London, New York, Tokyo, Manchester, San Francisco, and beyond. Members get access to chapter-led group rides, exclusive kit, the annual Prestige team event, and an international calendar of training camps. RCC is one of the largest organised cycling communities in the world.',
        city: 'London',
        country: 'UK',
        primarySport: Sport.CYCLING,
        clubType: ClubType.COMMUNITY,
        website: 'https://www.rapha.cc/clubhouses',
        instagram: 'https://www.instagram.com/raphacycling',
        sourceUrls: ['https://www.rapha.cc/clubhouses', 'https://en.wikipedia.org/wiki/Rapha_(sportswear)'],
    },
];

async function main() {
    console.log(`🌍 Seeding ${CLUBS.length} global clubs...`);

    for (const c of CLUBS) {
        const existing = await db.club.findUnique({ where: { slug: c.slug } });

        const data = {
            name: c.name,
            tagline: c.tagline,
            description: c.description,
            city: c.city,
            state: c.state ?? null,
            country: c.country,
            primarySport: c.primarySport,
            clubType: c.clubType,
            website: c.website ?? null,
            instagram: c.instagram ?? null,
            facebook: c.facebook ?? null,
            strava: c.strava ?? null,
            sourceUrls: c.sourceUrls,
            verified: true,
            featured: true,
            dataQualityStatus: DataQualityStatus.COMPLETE,
        };

        if (existing) {
            await db.club.update({ where: { slug: c.slug }, data });
            console.log(`  ↻ updated  ${c.name} — ${c.city}, ${c.country}`);
        } else {
            await db.club.create({ data: { slug: c.slug, ...data } });
            console.log(`  + created  ${c.name} — ${c.city}, ${c.country}`);
        }
    }

    console.log('✅ Done. Add cover images via /admin/clubs.');
}

main()
    .catch((e) => { console.error('Seed error:', e); process.exit(1); })
    .finally(() => db.$disconnect());
