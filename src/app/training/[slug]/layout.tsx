import { prisma } from '@/lib/prisma';
import { Metadata } from 'next';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const params = await props.params;
    const plan = await prisma.trainingPlan.findUnique({
        where: { slug: params.slug },
        select: { title: true, goal: true, level: true, sport: true }
    });

    if (!plan) return {};

    return {
        title: `${plan.title} (${plan.level}) - ${plan.sport} Training Plan`,
        description: plan.goal || `Follow our ${plan.level} level ${plan.sport} training plan. Structured workouts specifically designed to help you reach your goals.`,
        alternates: {
            canonical: `/training/${params.slug}`,
        },
    };
}

export default function TrainingPlanLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
