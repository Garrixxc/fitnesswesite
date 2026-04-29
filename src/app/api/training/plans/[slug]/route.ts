import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { unstable_cache } from 'next/cache';
import { notFound } from 'next/navigation';

// TypeScript types for API responses
export type TrainingPlanDetail = {
    id: string;
    title: string;
    slug: string;
    sport: string;
    level: string;
    description: string | null;
    goal: string;
    durationWeeks: number;
    daysPerWeekMin: number;
    daysPerWeekMax: number;
    tags: string[];
    focusAreas: string[];
    coverImage: string | null;
    weeks: TrainingWeekDetail[];
};

export type TrainingWeekDetail = {
    id: string;
    weekNumber: number;
    keySessions: string[];
    longRunMetric: string | null;
    notes: string | null;
    workouts: TrainingWorkoutDetail[];
};

export type TrainingWorkoutDetail = {
    id: string;
    dayOfWeek: number;
    workoutType: string;
    durationOrDistance: string;
    intensity: string;
    description: string;
};

// Cached query for plan detail
const getPlanBySlug = unstable_cache(
    async (slug: string) => {
        const plan = await prisma.trainingPlan.findUnique({
            where: { slug, isPublished: true },
            include: {
                weeks: {
                    orderBy: { weekNumber: 'asc' },
                    include: {
                        workouts: {
                            orderBy: { dayOfWeek: 'asc' },
                        },
                    },
                },
            },
        });

        return plan;
    },
    ['training-plan-detail'],
    {
        revalidate: 3600, // 1 hour
    }
);

export async function GET(request: Request, props: { params: Promise<{ slug: string }> }) {
    const params = await props.params;
    try {
        const { slug } = params;

        const plan = await getPlanBySlug(slug);

        if (!plan) {
            return NextResponse.json(
                { error: 'Training plan not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ plan }, { status: 200 });
    } catch (error) {
        console.error('Error fetching training plan:', error);
        return NextResponse.json(
            { error: 'Failed to fetch training plan' },
            { status: 500 }
        );
    }
}
