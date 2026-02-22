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
            'A relentless full-body circuit that builds stamina, strength, and grit — all without a single piece of equipment. This one separates pretenders from contenders.',
        difficulty: 'Intermediate',
        durationEstimate: '22 min',
        steps: [
            { title: 'Warm-up March in Place', stepType: 'TIMER', durationSeconds: 90 },
            { title: 'Jumping Jacks', stepType: 'TIMER', durationSeconds: 60 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Plank Hold', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Bodyweight Squats', stepType: 'REPS', reps: 25, instructions: 'Full depth, chest up. No half reps.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Alternating Lunges', stepType: 'REPS', reps: 20, instructions: '20 reps each leg. Keep your core tight.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Mountain Climbers', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Push-ups', stepType: 'REPS', reps: 15, instructions: 'Full range. Chest to floor.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'High Knees', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Burpees', stepType: 'TIMER', durationSeconds: 40 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30 },
            { title: 'Plank Hold', stepType: 'TIMER', durationSeconds: 60 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Glute Bridge', stepType: 'REPS', reps: 20, instructions: 'Squeeze at the top. Hold 2 seconds.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Superman Hold', stepType: 'TIMER', durationSeconds: 30 },
            { title: 'Cooldown Breathing', stepType: 'TIMER', durationSeconds: 90 },
        ],
    },
    {
        slug: 'cult-classic',
        title: 'Cult Classic',
        tagline: 'The essentials. Simple. Brutal.',
        description:
            'A no-BS workout hitting every major movement pattern. This is the one you keep coming back to — and the one that keeps humbling you.',
        difficulty: 'Intermediate',
        durationEstimate: '20 min',
        steps: [
            { title: 'Jumping Jacks', stepType: 'TIMER', durationSeconds: 60 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Push-ups', stepType: 'REPS', reps: 20, instructions: 'Full range of motion. No shortcuts.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Wall Sit', stepType: 'TIMER', durationSeconds: 60 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'High Knees', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Bodyweight Squats', stepType: 'REPS', reps: 25, instructions: 'Deep squats. Thighs parallel to floor.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Plank', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Burpees', stepType: 'REPS', reps: 10, instructions: 'Full burpees with jump at the top.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 25 },
            { title: 'Mountain Climbers', stepType: 'TIMER', durationSeconds: 40 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Tricep Dips (on chair)', stepType: 'REPS', reps: 15, instructions: 'Use a sturdy chair. Full extension.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Side Plank (Left)', stepType: 'TIMER', durationSeconds: 30 },
            { title: 'Side Plank (Right)', stepType: 'TIMER', durationSeconds: 30 },
            { title: 'Cooldown Stretch', stepType: 'TIMER', durationSeconds: 60 },
        ],
    },
    {
        slug: 'no-mercy-7',
        title: 'No Mercy 7',
        tagline: '7 rounds. Zero mercy.',
        description:
            'A high-intensity circuit designed to push your limits. 7 rounds of pain — each one harder than the last. You asked for more? Here it is.',
        difficulty: 'Advanced',
        durationEstimate: '18 min',
        steps: [
            // Round 1
            { title: 'Burpees', stepType: 'TIMER', durationSeconds: 30 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            // Round 2
            { title: 'Air Squats', stepType: 'TIMER', durationSeconds: 40 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            // Round 3
            { title: 'Push-ups', stepType: 'REPS', reps: 20, instructions: 'Explosive. Clap if you can.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            // Round 4
            { title: 'Plank', stepType: 'TIMER', durationSeconds: 60 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            // Round 5
            { title: 'Mountain Climbers', stepType: 'TIMER', durationSeconds: 40 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            // Round 6
            { title: 'Glute Bridge', stepType: 'REPS', reps: 25, instructions: 'Hold each rep at the top for 2 seconds.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            // Round 7
            { title: 'Burpees (Final Round)', stepType: 'TIMER', durationSeconds: 40 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            // Bonus
            { title: 'Jump Squats', stepType: 'TIMER', durationSeconds: 30 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'High Knees', stepType: 'TIMER', durationSeconds: 40 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            { title: 'Plank to Push-up', stepType: 'TIMER', durationSeconds: 40 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Dead Bug', stepType: 'TIMER', durationSeconds: 40 },
            { title: 'Cooldown Breathing', stepType: 'TIMER', durationSeconds: 60 },
        ],
    },
    {
        slug: 'apartment-assassin',
        title: 'Apartment Assassin',
        tagline: 'Quiet moves. Loud results.',
        description:
            'Low-impact exercises perfect for small spaces — but don\'t let "quiet" fool you. This will burn. Your downstairs neighbor will never know, but your muscles will.',
        difficulty: 'Beginner',
        durationEstimate: '18 min',
        steps: [
            { title: 'Slow Squats', stepType: 'TIMER', durationSeconds: 60, instructions: '3-second down, 3-second up.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Reverse Lunges', stepType: 'REPS', reps: 16, instructions: '16 reps each leg. Controlled and slow.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Dead Bug', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Side Plank (Left)', stepType: 'TIMER', durationSeconds: 35 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            { title: 'Side Plank (Right)', stepType: 'TIMER', durationSeconds: 35 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Glute Bridge', stepType: 'REPS', reps: 20, instructions: 'Squeeze hard at the top. Hold 3 seconds.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Wall Sit', stepType: 'TIMER', durationSeconds: 50 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Superman Hold', stepType: 'TIMER', durationSeconds: 30 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10 },
            { title: 'Calf Raises', stepType: 'REPS', reps: 25, instructions: 'Slow and controlled. Pause at the top.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Plank Hold', stepType: 'TIMER', durationSeconds: 60 },
            { title: 'Cooldown Stretch', stepType: 'TIMER', durationSeconds: 90 },
        ],
    },
    {
        slug: 'urban-athlete',
        title: 'Urban Athlete',
        tagline: 'Functional strength for the modern jungle.',
        description:
            'A high-intensity functional training circuit designed to build explosive power, agility, and metabolic conditioning. No gym required, just your environment and your will.',
        difficulty: 'Advanced',
        durationEstimate: '25 min',
        steps: [
            { title: 'Dynamic Warm-up', stepType: 'TIMER', durationSeconds: 180, instructions: 'Arm circles, leg swings, and light jumping jacks.' },
            { title: 'Burpee Broad Jumps', stepType: 'TIMER', durationSeconds: 60, instructions: 'Perform a burpee, then jump forward as far as possible.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Plyometric Push-ups', stepType: 'REPS', reps: 15, instructions: 'Explode off the floor. Clap if you can.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Skater Jumps', stepType: 'TIMER', durationSeconds: 60, instructions: 'Jump side to side, landing softly on one leg.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Plank with Shoulder Taps', stepType: 'TIMER', durationSeconds: 60 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Jump Squats', stepType: 'REPS', reps: 20, instructions: 'Maximum height on every jump.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30 },
            { title: 'Mountain Climbers (Sprint)', stepType: 'TIMER', durationSeconds: 45, instructions: 'Go as fast as possible.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Reverse Lunges to Knee Drive', stepType: 'REPS', reps: 12, instructions: '12 reps per leg. Explosive drive.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'V-Ups', stepType: 'REPS', reps: 15, instructions: 'Touch your toes at the top.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Bear Crawl (Forward/Back)', stepType: 'TIMER', durationSeconds: 60, instructions: 'Small space? Just go back and forth.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30 },
            { title: 'High Knees', stepType: 'TIMER', durationSeconds: 60 },
            { title: 'Cooldown & Mobility', stepType: 'TIMER', durationSeconds: 180 },
        ],
    },
    {
        slug: 'midnight-marauder',
        title: 'Midnight Marauder',
        tagline: 'Strike when the world is asleep.',
        description:
            'A relentless cardio-heavy session designed for absolute intensity. High reps, short rests, and zero excuses. This is how you outwork the competition.',
        difficulty: 'Intermediate',
        durationEstimate: '20 min',
        steps: [
            { title: 'Shadow Boxing', stepType: 'TIMER', durationSeconds: 120, instructions: 'Light feet, quick hands.' },
            { title: 'High Knees', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Mountain Climbers', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Jumping Jacks', stepType: 'TIMER', durationSeconds: 60 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Burpees', stepType: 'REPS', reps: 15 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Air Squats', stepType: 'REPS', reps: 30, instructions: 'Fast pace, keep the form.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Plank Jacks', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Alternating Lunges', stepType: 'REPS', reps: 24, instructions: '12 per leg.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Tucks Jumps', stepType: 'REPS', reps: 10, instructions: 'Bring knees to chest.' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30 },
            { title: 'Sprinting in Place', stepType: 'TIMER', durationSeconds: 30, instructions: 'Max effort!' },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30 },
            { title: 'Hand-Release Push-ups', stepType: 'REPS', reps: 12 },
            { title: 'Cooldown Breathing', stepType: 'TIMER', durationSeconds: 120 },
        ],
    },
    {
        slug: 'zen-fire',
        title: 'Zen Fire',
        tagline: 'Stillness meets explosion.',
        description:
            'A unique fusion of isometric yoga holds and explosive plyometric movements. Balance your mind while pushing your muscles to the absolute limit. Feel the fire within.',
        difficulty: 'Intermediate',
        durationEstimate: '22 min',
        steps: [
            { title: 'Deep Breathing Warm-up', stepType: 'TIMER', durationSeconds: 120 },
            { title: 'Warrior II Hold (Left)', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Jump Squats (Immediate)', stepType: 'REPS', reps: 10 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Warrior II Hold (Right)', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Jump Squats (Immediate)', stepType: 'REPS', reps: 10 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20 },
            { title: 'Plank Hold (Zen)', stepType: 'TIMER', durationSeconds: 60 },
            { title: 'Explosive Push-ups (Fire)', stepType: 'REPS', reps: 10 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30 },
            { title: 'Chair Pose Hold', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Burpees (Max Effort)', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30 },
            { title: 'Boat Pose Hold', stepType: 'TIMER', durationSeconds: 60 },
            { title: 'Mountain Climbers (Fast)', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30 },
            { title: 'Goddess Squat Pulse', stepType: 'TIMER', durationSeconds: 45 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15 },
            { title: 'Tree Pose (Left)', stepType: 'TIMER', durationSeconds: 30 },
            { title: 'Tree Pose (Right)', stepType: 'TIMER', durationSeconds: 30 },
            { title: 'Final Zen Shavasana', stepType: 'TIMER', durationSeconds: 180 },
        ],
    },
];

async function main() {
    console.log('🏋️ Seeding workout programs (upgraded intensity)...');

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
            console.log(`  ✅ Updated: ${prog.title} (${prog.steps.length} steps, ~${prog.durationEstimate})`);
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
            console.log(`  ✅ Created: ${prog.title} (${prog.steps.length} steps, ~${prog.durationEstimate})`);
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
