'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Clock, Flame, Zap, Timer } from 'lucide-react';

interface WorkoutSummary {
    id: string;
    slug: string;
    title: string;
    tagline: string;
    difficulty: string;
    durationEstimate: string;
    steps: { stepType: string }[];
}

const DIFFICULTY_COLORS: Record<string, string> = {
    Beginner: 'bg-green-100 text-green-700',
    Intermediate: 'bg-blue-100 text-blue-700',
    Advanced: 'bg-red-100 text-red-700',
};

const DIFFICULTY_ICONS: Record<string, typeof Zap> = {
    Beginner: Zap,
    Intermediate: Flame,
    Advanced: Flame,
};

export function WorkoutCard({ program }: { program: WorkoutSummary }) {
    const { status } = useSession();
    const router = useRouter();
    const chipColor = DIFFICULTY_COLORS[program.difficulty] || 'bg-gray-100 text-gray-700';
    const Icon = DIFFICULTY_ICONS[program.difficulty] || Zap;

    const stepCount = program.steps.length;
    const timerSteps = program.steps.filter((s) => s.stepType === 'TIMER' || s.stepType === 'REST').length;

    const handleClick = (e: React.MouseEvent) => {
        if (status !== 'authenticated') {
            e.preventDefault();
            router.push(`/signin?callbackUrl=/workouts/${program.slug}`);
        }
    };

    return (
        <Link href={`/workouts/${program.slug}`} onClick={handleClick} className="group block">
            <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-charcoal/10 bg-white p-8 shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
                        <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${chipColor}`}>
                        {program.difficulty}
                    </span>
                </div>

                {/* Title */}
                <h3 className="mt-6 text-2xl font-bold text-charcoal">{program.title}</h3>

                {/* Tagline */}
                <p className="mt-3 line-clamp-2 flex-1 leading-relaxed text-charcoal/60">{program.tagline}</p>

                {/* Metadata */}
                <div className="mt-6 space-y-3 border-t border-charcoal/5 pt-6">
                    <div className="flex items-center gap-3 text-sm font-medium text-charcoal/70">
                        <Clock className="h-4 w-4 text-primary" />
                        {program.durationEstimate}
                    </div>
                    <div className="flex items-center gap-3 text-sm font-medium text-charcoal/70">
                        <Timer className="h-4 w-4 text-primary" />
                        {stepCount} steps · {timerSteps} timed
                    </div>
                </div>

                {/* CTA */}
                <div className="mt-8">
                    <div className="flex w-full items-center justify-center gap-2 rounded-2xl bg-charcoal py-3 font-bold text-white transition-all group-hover:bg-primary">
                        Start Workout
                    </div>
                </div>
            </div>
        </Link>
    );
}
