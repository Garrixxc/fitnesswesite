// prisma/seed-workouts.ts
// Seeds 4 home workout programs with their steps.
// Run: npx tsx prisma/seed-workouts.ts

import { PrismaClient } from '../src/generated/client';

const prisma = new PrismaClient();

type StepInput = {
    title: string;
    stepType: 'TIMER' | 'REPS' | 'REST';
    durationSeconds?: number;
    reps?: number;
    instructions?: string;
};

interface ProgramInput {
    slug: string;
    title: string;
    tagline: string;
    description: string;
    difficulty: string;
    durationEstimate: string;
    steps: StepInput[];
}

const PROGRAMS: ProgramInput[] = [
    {
        slug: 'the-walking-dead',
        title: 'The Walking Dead',
        tagline: 'Full-body endurance, no mercy.',
        description:
            'A relentless full-body circuit that builds stamina, strength, and grit — all without a single piece of equipment.',
        difficulty: 'Intermediate',
        durationEstimate: '12 min',
        steps: [
            { title: 'Warm-up March in Place', stepType: 'TIMER', durationSeconds: 60 },
            { title: 'Plank Hold', stepType: 'TIMER', durationSeconds: 30 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            { title: 'Bodyweight Squats', stepType: 'REPS', reps: 15, instructions: 'Full depth, chest up.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Alternating Lunges', stepType: 'REPS', reps: 12, instructions: '12 reps each leg.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Mountain Climbers', stepType: 'TIMER', durationSeconds: 30 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Cooldown Breathing', stepType: 'TIMER', durationSeconds: 60 },
        ],
    },
    {
        slug: 'cult-classic',
        title: 'Cult Classic',
        tagline: 'The essentials. Simple. Brutal.',
        description:
            'A no-BS workout hitting every major movement pattern. This is the one you keep coming back to.',
        difficulty: 'Beginner',
        durationEstimate: '10 min',
        steps: [
            { title: 'Jumping Jacks', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            { title: 'Push-ups', stepType: 'REPS', reps: 12, instructions: 'Full range of motion.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Wall Sit', stepType: 'TIMER', durationSeconds: 40 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'High Knees', stepType: 'TIMER', durationSeconds: 30 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Plank', stepType: 'TIMER', durationSeconds: 30 },
        ],
    },
    {
        slug: 'no-mercy-7',
        title: 'No Mercy 7',
        tagline: '7 minutes. All gas.',
        description:
            'A high-intensity blitz designed to torch every muscle in under 7 minutes. No excuses.',
        difficulty: 'Advanced',
        durationEstimate: '7 min',
        steps: [
            { title: 'Burpees', stepType: 'TIMER', durationSeconds: 20 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            { title: 'Air Squats', stepType: 'TIMER', durationSeconds: 20 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            { title: 'Push-ups', stepType: 'TIMER', durationSeconds: 20 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            { title: 'Plank', stepType: 'TIMER', durationSeconds: 30 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            { title: 'Mountain Climbers', stepType: 'TIMER', durationSeconds: 20 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            { title: 'Glute Bridge', stepType: 'TIMER', durationSeconds: 30 },
        ],
    },
    {
        slug: 'apartment-assassin',
        title: 'Apartment Assassin',
        tagline: 'Quiet moves. Loud results.',
        description:
            'Low-impact, zero-noise exercises perfect for small spaces. Your downstairs neighbor will never know.',
        difficulty: 'Beginner',
        durationEstimate: '10 min',
        steps: [
            { title: 'Slow Squats', stepType: 'TIMER', durationSeconds: 40 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            { title: 'Reverse Lunges', stepType: 'REPS', reps: 12, instructions: '12 reps each leg.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Dead Bug', stepType: 'TIMER', durationSeconds: 30 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            { title: 'Side Plank (Left)', stepType: 'TIMER', durationSeconds: 25 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            { title: 'Side Plank (Right)', stepType: 'TIMER', durationSeconds: 25 },
            { title: 'Cooldown Stretch', stepType: 'TIMER', durationSeconds: 60 },
        ],
    },
];

async function main() {
    console.log('🏋️ Seeding workout programs...');

    for (const prog of PROGRAMS) {
        const existing = await prisma.workoutProgram.findUnique({ where: { slug: prog.slug } });

        if (existing) {
            // Delete old steps and update
            await prisma.workoutStep.deleteMany({ where: { programId: existing.id } });
            await prisma.workoutProgram.update({
                where: { id: existing.id },
                data: {
                    title: prog.title,
                    tagline: prog.tagline,
                    description: prog.description,
                    difficulty: prog.difficulty,
                    durationEstimate: prog.durationEstimate,
                    isPublished: true,
                    steps: {
                        create: prog.steps.map((s, i) => ({
                            order: i + 1,
                            title: s.title,
                            stepType: s.stepType,
                            durationSeconds: s.durationSeconds ?? null,
                            reps: s.reps ?? null,
                            instructions: s.instructions ?? null,
                        })),
                    },
                },
            });
            console.log(`  ✅ Updated: ${prog.title}`);
        } else {
            await prisma.workoutProgram.create({
                data: {
                    slug: prog.slug,
                    title: prog.title,
                    tagline: prog.tagline,
                    description: prog.description,
                    difficulty: prog.difficulty,
                    durationEstimate: prog.durationEstimate,
                    isPublished: true,
                    steps: {
                        create: prog.steps.map((s, i) => ({
                            order: i + 1,
                            title: s.title,
                            stepType: s.stepType,
                            durationSeconds: s.durationSeconds ?? null,
                            reps: s.reps ?? null,
                            instructions: s.instructions ?? null,
                        })),
                    },
                },
            });
            console.log(`  ✅ Created: ${prog.title}`);
        }
    }

    console.log('🎉 Workout seeding complete!');
}

main()
    .catch((e) => {
        console.error('Seed error:', e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
