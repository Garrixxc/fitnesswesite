/**
 * Backfill clean descriptions on scraped events that still have the old
 * "{name} — {city}. Source: {url}. Verify before publishing." placeholder.
 *
 * Re-uses the same wording rules as the live reconciler so DB and future
 * scrapes stay consistent.
 *
 * Run:  npx tsx prisma/backfill-event-descriptions.ts
 *       npx tsx prisma/backfill-event-descriptions.ts --dry
 */
import { PrismaClient, Sport } from '../src/generated/client';

const db = new PrismaClient();
const DRY = process.argv.includes('--dry');

type Sportish = 'RUN' | 'CYCLING' | 'TRIATHLON' | 'SWIM' | 'TREK' | 'OTHER';

function generate(ev: {
    title:          string;
    city:           string | null;
    state:          string | null;
    sport:          Sport;
    startDate:      Date;
    organizerName:  string | null;
    distanceKm?:    number | null;
}): string {
    const where = [ev.city, ev.state].filter(Boolean).join(', ') || 'India';
    const dateStr = ev.startDate.toLocaleDateString('en-IN', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });

    const sport = ev.sport as Sportish;
    const opener: Record<Sportish, string> = {
        RUN:       `Lace up for ${ev.title} — a running event coming to ${where} on ${dateStr}.`,
        CYCLING:   `Saddle up for ${ev.title} — a cycling event in ${where} on ${dateStr}.`,
        TRIATHLON: `Swim, bike, run. ${ev.title} brings triathlon to ${where} on ${dateStr}.`,
        SWIM:      `${ev.title} is an open-water swim event in ${where} on ${dateStr}.`,
        TREK:      `Hit the trail at ${ev.title} — a trek in ${where} on ${dateStr}.`,
        OTHER:     `${ev.title} is a fitness event in ${where} on ${dateStr}.`,
    };

    const lines = [opener[sport] ?? opener.OTHER];

    if (ev.distanceKm) {
        lines.push(`Featured distance: ${ev.distanceKm}K. Multiple categories may be available — check the registration page for details.`);
    }

    if (ev.organizerName) {
        lines.push(`Hosted by ${ev.organizerName}. Registration is open via the organizer's website.`);
    } else {
        lines.push(`Registration is open via the organizer's website.`);
    }

    return lines.join('\n\n');
}

async function main() {
    const events = await db.event.findMany({
        where: {
            OR: [
                { description: { contains: 'Verify before publishing' } },
                { description: { contains: 'Verify details before publishing' } },
                { description: { contains: 'Registered via' } },
            ],
        },
        include: {
            registrationTypes: { orderBy: { distanceKm: 'asc' }, take: 1 },
        },
    });

    console.log(`${DRY ? '[dry-run] ' : ''}Found ${events.length} events with placeholder descriptions.`);

    let updated = 0;
    for (const ev of events) {
        const fresh = generate({
            title:         ev.title,
            city:          ev.city,
            state:         ev.state,
            sport:         ev.sport,
            startDate:     ev.startDate,
            organizerName: ev.organizerName,
            distanceKm:    ev.registrationTypes[0]?.distanceKm ?? null,
        });

        if (DRY) {
            console.log(`  ↻ ${ev.slug}\n     → ${fresh.split('\n')[0]}`);
        } else {
            await db.event.update({ where: { id: ev.id }, data: { description: fresh } });
            updated++;
            console.log(`  ↻ ${ev.slug}`);
        }
    }

    console.log(`✅ Done. ${DRY ? 'Would update' : 'Updated'} ${DRY ? events.length : updated} events.`);
}

main()
    .catch((e) => { console.error('Backfill error:', e); process.exit(1); })
    .finally(() => db.$disconnect());
