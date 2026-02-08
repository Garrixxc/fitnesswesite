import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { unstable_cache } from 'next/cache';

// TypeScript types for API responses
export type TrainingPlanSummary = {
    id: string;
    title: string;
    slug: string;
    sport: string;
    level: string;
    durationWeeks: number;
    daysPerWeekMin: number;
    daysPerWeekMax: number;
    goal: string;
    tags: string[];
    focusAreas: string[];
    coverImage: string | null;
};

// Cached query for list of plans
const getPublishedPlans = unstable_cache(
    async (sport?: string, level?: string) => {
        const where: any = { isPublished: true };

        if (sport) {
            where.sport = sport;
        }

        if (level) {
            where.level = level;
        }

        return await prisma.trainingPlan.findMany({
            where,
            select: {
                id: true,
                title: true,
                slug: true,
                sport: true,
                level: true,
                durationWeeks: true,
                daysPerWeekMin: true,
                daysPerWeekMax: true,
                goal: true,
                tags: true,
                focusAreas: true,
                coverImage: true,
            },
            orderBy: {
                durationWeeks: 'asc',
            },
        });
    },
    ['training-plans'],
    {
        revalidate: 3600, // 1 hour
        tags: ['training-plans'],
    }
);

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const sport = searchParams.get('sport') || undefined;
        const level = searchParams.get('level') || undefined;

        const plans = await getPublishedPlans(sport, level);

        return NextResponse.json({ plans }, { status: 200 });
    } catch (error) {
        console.error('Error fetching training plans:', error);
        return NextResponse.json(
            { error: 'Failed to fetch training plans' },
            { status: 500 }
        );
    }
}
