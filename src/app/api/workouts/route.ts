import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { unstable_cache } from 'next/cache';

// Cached query for published workout programs
const getPublishedWorkouts = unstable_cache(
    async (difficulty?: string) => {
        const where: Record<string, unknown> = { isPublished: true };
        if (difficulty) {
            where.difficulty = difficulty;
        }

        return await prisma.workoutProgram.findMany({
            where,
            select: {
                id: true,
                slug: true,
                title: true,
                tagline: true,
                difficulty: true,
                durationEstimate: true,
                steps: {
                    select: { stepType: true },
                    orderBy: { order: 'asc' },
                },
            },
            orderBy: { createdAt: 'asc' },
        });
    },
    ['workout-programs'],
    { revalidate: 3600, tags: ['workout-programs'] }
);

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const difficulty = searchParams.get('difficulty') || undefined;

        const programs = await getPublishedWorkouts(difficulty);

        return NextResponse.json({ programs }, { status: 200 });
    } catch (error) {
        console.error('Error fetching workout programs:', error);
        return NextResponse.json(
            { error: 'Failed to fetch workout programs' },
            { status: 500 }
        );
    }
}
