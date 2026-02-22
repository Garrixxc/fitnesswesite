import { PrismaClient, StepCategory } from '../src/generated/client';

const prisma = new PrismaClient();

type StepInput = {
    title: string;
    stepType: 'TIMER' | 'REPS' | 'REST';
    durationSeconds?: number;
    reps?: number;
    instructions?: string;
    category?: StepCategory;
    metValue?: number;
};

interface ProgramInput {
    slug: string;
    title: string;
    tagline: string;
    description: string;
    difficulty: string;
    durationEstimate: string;
    defaultMet: number;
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
        defaultMet: 7.0,
        steps: [
            { title: 'Warm-up March in Place', stepType: 'TIMER', durationSeconds: 90, category: 'WARMUP', metValue: 3.0 },
            { title: 'Jumping Jacks', stepType: 'TIMER', durationSeconds: 60, category: 'HIIT', metValue: 8.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Plank Hold', stepType: 'TIMER', durationSeconds: 45, category: 'CORE', metValue: 4.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Bodyweight Squats', stepType: 'REPS', reps: 25, instructions: 'Full depth, chest up. No half reps.', category: 'STRENGTH', metValue: 6.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Alternating Lunges', stepType: 'REPS', reps: 20, instructions: '20 reps each leg. Keep your core tight.', category: 'STRENGTH', metValue: 6.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Mountain Climbers', stepType: 'TIMER', durationSeconds: 45, category: 'HIIT', metValue: 9.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Push-ups', stepType: 'REPS', reps: 15, instructions: 'Full range. Chest to floor.', category: 'STRENGTH', metValue: 7.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'High Knees', stepType: 'TIMER', durationSeconds: 45, category: 'HIIT', metValue: 10.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Burpees', stepType: 'TIMER', durationSeconds: 40, category: 'HIIT', metValue: 10.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30, category: 'REST', metValue: 1.0 },
            { title: 'Plank Hold', stepType: 'TIMER', durationSeconds: 60, category: 'CORE', metValue: 4.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Glute Bridge', stepType: 'REPS', reps: 20, instructions: 'Squeeze at the top. Hold 2 seconds.', category: 'STRENGTH', metValue: 5.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Superman Hold', stepType: 'TIMER', durationSeconds: 30, category: 'STRENGTH', metValue: 4.0 },
            { title: 'Cooldown Breathing', stepType: 'TIMER', durationSeconds: 90, category: 'YOGA', metValue: 2.0 },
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
        defaultMet: 6.5,
        steps: [
            { title: 'Jumping Jacks', stepType: 'TIMER', durationSeconds: 60, category: 'HIIT', metValue: 8.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Push-ups', stepType: 'REPS', reps: 20, instructions: 'Full range of motion. No shortcuts.', category: 'STRENGTH', metValue: 7.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Wall Sit', stepType: 'TIMER', durationSeconds: 60, category: 'STRENGTH', metValue: 4.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'High Knees', stepType: 'TIMER', durationSeconds: 45, category: 'HIIT', metValue: 10.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Bodyweight Squats', stepType: 'REPS', reps: 25, instructions: 'Deep squats. Thighs parallel to floor.', category: 'STRENGTH', metValue: 6.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Plank', stepType: 'TIMER', durationSeconds: 45, category: 'CORE', metValue: 4.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Burpees', stepType: 'REPS', reps: 10, instructions: 'Full burpees with jump at the top.', category: 'HIIT', metValue: 10.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 25, category: 'REST', metValue: 1.0 },
            { title: 'Mountain Climbers', stepType: 'TIMER', durationSeconds: 40, category: 'HIIT', metValue: 9.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Tricep Dips (on chair)', stepType: 'REPS', reps: 15, instructions: 'Use a sturdy chair. Full extension.', category: 'STRENGTH', metValue: 5.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Side Plank (Left)', stepType: 'TIMER', durationSeconds: 30, category: 'CORE', metValue: 4.0 },
            { title: 'Side Plank (Right)', stepType: 'TIMER', durationSeconds: 30, category: 'CORE', metValue: 4.0 },
            { title: 'Cooldown Stretch', stepType: 'TIMER', durationSeconds: 60, category: 'YOGA', metValue: 2.5 },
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
        defaultMet: 9.0,
        steps: [
            { title: 'Burpees', stepType: 'TIMER', durationSeconds: 30, category: 'HIIT', metValue: 11.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10, category: 'REST', metValue: 1.0 },
            { title: 'Air Squats', stepType: 'TIMER', durationSeconds: 40, category: 'HIIT', metValue: 8.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10, category: 'REST', metValue: 1.0 },
            { title: 'Push-ups', stepType: 'REPS', reps: 20, instructions: 'Explosive. Clap if you can.', category: 'HIIT', metValue: 9.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Plank', stepType: 'TIMER', durationSeconds: 60, category: 'CORE', metValue: 4.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Mountain Climbers', stepType: 'TIMER', durationSeconds: 40, category: 'HIIT', metValue: 10.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10, category: 'REST', metValue: 1.0 },
            { title: 'Glute Bridge', stepType: 'REPS', reps: 25, instructions: 'Hold each rep at the top for 2 seconds.', category: 'STRENGTH', metValue: 5.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Burpees (Final Round)', stepType: 'TIMER', durationSeconds: 40, category: 'HIIT', metValue: 12.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Jump Squats', stepType: 'TIMER', durationSeconds: 30, category: 'HIIT', metValue: 10.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'High Knees', stepType: 'TIMER', durationSeconds: 40, category: 'HIIT', metValue: 11.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10, category: 'REST', metValue: 1.0 },
            { title: 'Plank to Push-up', stepType: 'TIMER', durationSeconds: 40, category: 'CORE', metValue: 6.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Dead Bug', stepType: 'TIMER', durationSeconds: 40, category: 'CORE', metValue: 3.5 },
            { title: 'Cooldown Breathing', stepType: 'TIMER', durationSeconds: 60, category: 'YOGA', metValue: 2.0 },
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
        defaultMet: 4.5,
        steps: [
            { title: 'Slow Squats', stepType: 'TIMER', durationSeconds: 60, instructions: '3-second down, 3-second up.', category: 'STRENGTH', metValue: 5.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Reverse Lunges', stepType: 'REPS', reps: 16, instructions: '16 reps each leg. Controlled and slow.', category: 'STRENGTH', metValue: 5.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Dead Bug', stepType: 'TIMER', durationSeconds: 45, category: 'CORE', metValue: 3.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Side Plank (Left)', stepType: 'TIMER', durationSeconds: 35, category: 'CORE', metValue: 4.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10, category: 'REST', metValue: 1.0 },
            { title: 'Side Plank (Right)', stepType: 'TIMER', durationSeconds: 35, category: 'CORE', metValue: 4.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Glute Bridge', stepType: 'REPS', reps: 20, instructions: 'Squeeze hard at the top. Hold 3 seconds.', category: 'STRENGTH', metValue: 4.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Wall Sit', stepType: 'TIMER', durationSeconds: 50, category: 'STRENGTH', metValue: 3.5 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Superman Hold', stepType: 'TIMER', durationSeconds: 30, category: 'STRENGTH', metValue: 3.5 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 10, category: 'REST', metValue: 1.0 },
            { title: 'Calf Raises', stepType: 'REPS', reps: 25, instructions: 'Slow and controlled. Pause at the top.', category: 'STRENGTH', metValue: 3.5 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Plank Hold', stepType: 'TIMER', durationSeconds: 60, category: 'CORE', metValue: 4.0 },
            { title: 'Cooldown Stretch', stepType: 'TIMER', durationSeconds: 90, category: 'YOGA', metValue: 2.0 },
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
        defaultMet: 8.5,
        steps: [
            { title: 'Dynamic Warm-up', stepType: 'TIMER', durationSeconds: 180, instructions: 'Arm circles, leg swings, and light jumping jacks.', category: 'WARMUP', metValue: 3.5 },
            { title: 'Burpee Broad Jumps', stepType: 'TIMER', durationSeconds: 60, instructions: 'Perform a burpee, then jump forward as far as possible.', category: 'HIIT', metValue: 10.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Plyometric Push-ups', stepType: 'REPS', reps: 15, instructions: 'Explode off the floor. Clap if you can.', category: 'STRENGTH', metValue: 9.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Skater Jumps', stepType: 'TIMER', durationSeconds: 60, instructions: 'Jump side to side, landing softly on one leg.', category: 'HIIT', metValue: 9.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Plank with Shoulder Taps', stepType: 'TIMER', durationSeconds: 60, category: 'CORE', metValue: 5.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Jump Squats', stepType: 'REPS', reps: 20, instructions: 'Maximum height on every jump.', category: 'HIIT', metValue: 10.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30, category: 'REST', metValue: 1.0 },
            { title: 'Mountain Climbers (Sprint)', stepType: 'TIMER', durationSeconds: 45, instructions: 'Go as fast as possible.', category: 'HIIT', metValue: 11.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Reverse Lunges to Knee Drive', stepType: 'REPS', reps: 12, instructions: '12 reps per leg. Explosive drive.', category: 'STRENGTH', metValue: 8.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'V-Ups', stepType: 'REPS', reps: 15, instructions: 'Touch your toes at the top.', category: 'CORE', metValue: 6.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Bear Crawl (Forward/Back)', stepType: 'TIMER', durationSeconds: 60, instructions: 'Small space? Just go back and forth.', category: 'HIIT', metValue: 9.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30, category: 'REST', metValue: 1.0 },
            { title: 'High Knees', stepType: 'TIMER', durationSeconds: 60, category: 'HIIT', metValue: 11.0 },
            { title: 'Cooldown & Mobility', stepType: 'TIMER', durationSeconds: 180, category: 'YOGA', metValue: 2.5 },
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
        defaultMet: 9.0,
        steps: [
            { title: 'Shadow Boxing', stepType: 'TIMER', durationSeconds: 120, instructions: 'Light feet, quick hands.', category: 'HIIT', metValue: 8.0 },
            { title: 'High Knees', stepType: 'TIMER', durationSeconds: 45, category: 'HIIT', metValue: 11.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Mountain Climbers', stepType: 'TIMER', durationSeconds: 45, category: 'HIIT', metValue: 10.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Jumping Jacks', stepType: 'TIMER', durationSeconds: 60, category: 'HIIT', metValue: 8.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Burpees', stepType: 'REPS', reps: 15, category: 'HIIT', metValue: 10.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Air Squats', stepType: 'REPS', reps: 30, instructions: 'Fast pace, keep the form.', category: 'HIIT', metValue: 8.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Plank Jacks', stepType: 'TIMER', durationSeconds: 45, category: 'HIIT', metValue: 8.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Alternating Lunges', stepType: 'REPS', reps: 24, instructions: '12 per leg.', category: 'HIIT', metValue: 8.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Tucks Jumps', stepType: 'REPS', reps: 10, instructions: 'Bring knees to chest.', category: 'HIIT', metValue: 12.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30, category: 'REST', metValue: 1.0 },
            { title: 'Sprinting in Place', stepType: 'TIMER', durationSeconds: 30, instructions: 'Max effort!', category: 'HIIT', metValue: 12.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30, category: 'REST', metValue: 1.0 },
            { title: 'Hand-Release Push-ups', stepType: 'REPS', reps: 12, category: 'STRENGTH', metValue: 8.0 },
            { title: 'Cooldown Breathing', stepType: 'TIMER', durationSeconds: 120, category: 'YOGA', metValue: 2.0 },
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
        defaultMet: 6.0,
        steps: [
            { title: 'Deep Breathing Warm-up', stepType: 'TIMER', durationSeconds: 120, category: 'YOGA', metValue: 2.0 },
            { title: 'Warrior II Hold (Left)', stepType: 'TIMER', durationSeconds: 45, category: 'YOGA', metValue: 3.5 },
            { title: 'Jump Squats (Immediate)', stepType: 'REPS', reps: 10, category: 'HIIT', metValue: 10.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Warrior II Hold (Right)', stepType: 'TIMER', durationSeconds: 45, category: 'YOGA', metValue: 3.5 },
            { title: 'Jump Squats (Immediate)', stepType: 'REPS', reps: 10, category: 'HIIT', metValue: 10.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 20, category: 'REST', metValue: 1.0 },
            { title: 'Plank Hold (Zen)', stepType: 'TIMER', durationSeconds: 60, category: 'CORE', metValue: 4.5 },
            { title: 'Explosive Push-ups (Fire)', stepType: 'REPS', reps: 10, category: 'HIIT', metValue: 10.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30, category: 'REST', metValue: 1.0 },
            { title: 'Chair Pose Hold', stepType: 'TIMER', durationSeconds: 45, category: 'YOGA', metValue: 4.0 },
            { title: 'Burpees (Max Effort)', stepType: 'TIMER', durationSeconds: 45, category: 'HIIT', metValue: 11.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30, category: 'REST', metValue: 1.0 },
            { title: 'Boat Pose Hold', stepType: 'TIMER', durationSeconds: 60, category: 'CORE', metValue: 4.0 },
            { title: 'Mountain Climbers (Fast)', stepType: 'TIMER', durationSeconds: 45, category: 'HIIT', metValue: 11.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 30, category: 'REST', metValue: 1.0 },
            { title: 'Goddess Squat Pulse', stepType: 'TIMER', durationSeconds: 45, category: 'STRENGTH', metValue: 5.0 },
            { title: 'Rest', stepType: 'REST', durationSeconds: 15, category: 'REST', metValue: 1.0 },
            { title: 'Tree Pose (Left)', stepType: 'TIMER', durationSeconds: 30, category: 'YOGA', metValue: 2.5 },
            { title: 'Tree Pose (Right)', stepType: 'TIMER', durationSeconds: 30, category: 'YOGA', metValue: 2.5 },
            { title: 'Final Zen Shavasana', stepType: 'TIMER', durationSeconds: 180, category: 'YOGA', metValue: 1.5 },
        ],
    },
];

async function main() {
    console.log('🏋️ Seeding workout programs (with calorie metadata)...');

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
                    defaultMet: prog.defaultMet,
                    isPublished: true,
                    steps: {
                        create: prog.steps.map((s, i) => ({
                            order: i + 1,
                            title: s.title,
                            stepType: s.stepType,
                            durationSeconds: s.durationSeconds ?? null,
                            reps: s.reps ?? null,
                            instructions: s.instructions ?? null,
                            category: s.category ?? null,
                            metValue: s.metValue ?? null,
                        })),
                    },
                },
            });
            console.log(`  ✅ Updated: ${prog.title} (MET ${prog.defaultMet}, ${prog.steps.length} steps)`);
        } else {
            await prisma.workoutProgram.create({
                data: {
                    slug: prog.slug,
                    title: prog.title,
                    tagline: prog.tagline,
                    description: prog.description,
                    difficulty: prog.difficulty,
                    durationEstimate: prog.durationEstimate,
                    defaultMet: prog.defaultMet,
                    isPublished: true,
                    steps: {
                        create: prog.steps.map((s, i) => ({
                            order: i + 1,
                            title: s.title,
                            stepType: s.stepType,
                            durationSeconds: s.durationSeconds ?? null,
                            reps: s.reps ?? null,
                            instructions: s.instructions ?? null,
                            category: s.category ?? null,
                            metValue: s.metValue ?? null,
                        })),
                    },
                },
            });
            console.log(`  ✅ Created: ${prog.title} (MET ${prog.defaultMet}, ${prog.steps.length} steps)`);
        }
    }

    console.log('🎉 Workout seeding with MET metadata complete!');
}

main()
    .catch((e) => {
        console.error('Seed error:', e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
