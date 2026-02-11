'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { TrainingPlanSummary } from '@/types/training';
import { Calendar, Target, Trophy, Zap } from 'lucide-react';

type Props = {
    plan: TrainingPlanSummary;
};

const SPORT_ICONS: Record<string, any> = {
    RUN: Zap,
    CYCLING: Target,
    TRIATHLON: Trophy,
    SWIM: Target,
    TREK: Target,
    OTHER: Target,
};

const LEVEL_COLORS: Record<string, string> = {
    BEGINNER: 'bg-green-100 text-green-700',
    INTERMEDIATE: 'bg-blue-100 text-blue-700',
    ADVANCED: 'bg-purple-100 text-purple-700',
    ELITE: 'bg-red-100 text-red-700',
};

export function TrainingPlanCard({ plan }: Props) {
    const { status } = useSession();
    const router = useRouter();
    const Icon = SPORT_ICONS[plan.sport] || Target;
    const levelColor = LEVEL_COLORS[plan.level] || 'bg-gray-100 text-gray-700';

    const handleCardClick = (e: React.MouseEvent) => {
        if (status !== 'authenticated') {
            e.preventDefault();
            router.push(`/signin?callbackUrl=/training/${plan.slug}`);
        }
    };

    return (
        <Link href={`/training/${plan.slug}`} onClick={handleCardClick} className="group block">
            <div className="overflow-hidden rounded-3xl border border-charcoal/10 bg-white p-8 shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-warm-beige/50">
                        <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${levelColor}`}>
                        {plan.level}
                    </span>
                </div>

                {/* Title */}
                <h3 className="mt-6 text-2xl font-bold text-charcoal">{plan.title}</h3>

                {/* Goal */}
                <p className="mt-4 line-clamp-2 leading-relaxed text-charcoal/60">{plan.goal}</p>

                {/* Metadata */}
                <div className="mt-6 space-y-3 border-t border-charcoal/5 pt-6">
                    <div className="flex items-center gap-3 text-sm font-medium text-charcoal/70">
                        <Calendar className="h-4 w-4 text-primary" />
                        {plan.durationWeeks} weeks
                    </div>
                    <div className="flex items-center gap-3 text-sm font-medium text-charcoal/70">
                        <Target className="h-4 w-4 text-primary" />
                        {plan.daysPerWeekMin}-{plan.daysPerWeekMax} days/week
                    </div>
                </div>

                {/* Focus Areas */}
                <div className="mt-6 flex flex-wrap gap-2">
                    {plan.focusAreas.slice(0, 3).map((area, idx) => (
                        <span key={idx} className="rounded-full bg-warm-beige/30 px-3 py-1 text-xs font-medium text-charcoal/70">
                            {area}
                        </span>
                    ))}
                </div>

                {/* CTA */}
                <div className="mt-8">
                    <div className="flex w-full items-center justify-center gap-2 rounded-2xl bg-charcoal py-3 font-bold text-white transition-all group-hover:bg-primary">
                        View Plan
                    </div>
                </div>
            </div>
        </Link>
    );
}
