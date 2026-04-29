import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { track } from '@/lib/analytics';

export async function POST(request: Request, props: { params: Promise<{ slug: string }> }) {
    const params = await props.params;
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = (session.user as any).id as string;
        const { slug } = params;

        const program = await prisma.workoutProgram.findUnique({
            where: { slug },
            select: { id: true },
        });

        if (!program) {
            return NextResponse.json({ error: 'Workout not found' }, { status: 404 });
        }

        const body = await request.json();
        const { totalTimeSeconds, stepsCompletedCount, caloriesBurned, intensity, pace, startedAt } = body;

        const completion = await prisma.workoutCompletion.create({
            data: {
                userId,
                programId: program.id,
                totalTimeSeconds: totalTimeSeconds || 0,
                stepsCompletedCount: stepsCompletedCount || 0,
                caloriesBurned: caloriesBurned || 0,
                intensity: intensity || 'Standard',
                pace: pace || 'Normal',
                startedAt: startedAt ? new Date(startedAt) : new Date(),
            },
        });

        track('workout_completed', {
            userId,
            programId: program.id,
            totalTimeSeconds,
            stepsCompletedCount,
            caloriesBurned,
            intensity,
            pace,
        });

        return NextResponse.json({ completion }, { status: 201 });
    } catch (error) {
        console.error('Error recording workout completion:', error);
        return NextResponse.json(
            { error: 'Failed to record completion' },
            { status: 500 }
        );
    }
}
