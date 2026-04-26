'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { TrainingPlanSummary } from '@/types/training';

type Props = {
    plan: TrainingPlanSummary;
};

const SPORT_TINT: Record<string, string> = {
    RUN:       '#F2EDE6',
    CYCLING:   '#E6EBE7',
    SWIM:      '#E4EAEC',
    TRIATHLON: '#1A1A1A',
    TREK:      '#ECE6D9',
    OTHER:     '#EEECE8',
};

const SPORT_LABELS: Record<string, string> = {
    RUN:       'Running',
    CYCLING:   'Cycling',
    SWIM:      'Swimming',
    TRIATHLON: 'Triathlon',
    TREK:      'Trekking',
    OTHER:     'Strength',
};

const LEVEL_LABELS: Record<string, string> = {
    BEGINNER:     'Beginner',
    INTERMEDIATE: 'Intermediate',
    ADVANCED:     'Advanced',
    ELITE:        'Elite',
};

/**
 * Editorial training-plan card — typographic week count anchored to the goal
 * sentence. Same palette + tag system as EventCard so train and events share a
 * brand, but no fixed aspect (no image to fill the body).
 */
export function TrainingPlanCard({ plan }: Props) {
    const { status } = useSession();
    const router     = useRouter();

    const tint   = SPORT_TINT[plan.sport] ?? SPORT_TINT.OTHER;
    const isDark = plan.sport === 'TRIATHLON';
    const fg     = isDark ? '#FFFFFF' : '#111111';

    const sportLabel = SPORT_LABELS[plan.sport] ?? plan.sport;
    const levelLabel = LEVEL_LABELS[plan.level] ?? plan.level;

    const daysLabel =
        plan.daysPerWeekMin === plan.daysPerWeekMax
            ? `${plan.daysPerWeekMin} days / wk`
            : `${plan.daysPerWeekMin}–${plan.daysPerWeekMax} days / wk`;

    const focusLine = plan.focusAreas.slice(0, 3).join(' · ');

    const handleCardClick = (e: React.MouseEvent) => {
        if (status !== 'authenticated') {
            e.preventDefault();
            router.push(`/signin?callbackUrl=/training/${plan.slug}`);
        }
    };

    return (
        <Link
            href={`/training/${plan.slug}`}
            onClick={handleCardClick}
            className="group block h-full"
        >
            <div
                className="relative flex h-full flex-col overflow-hidden rounded-xl p-7 transition-shadow duration-300 group-hover:shadow-[0_18px_40px_-20px_rgba(17,17,17,0.25)]"
                style={{ backgroundColor: tint, color: fg }}
            >
                {/* Soft radial behind the numeral for visual texture */}
                <div
                    className="pointer-events-none absolute -left-16 -top-20 h-72 w-72 rounded-full blur-3xl"
                    style={{ backgroundColor: isDark ? '#FFFFFF' : '#FFFFFF', opacity: isDark ? 0.06 : 0.55 }}
                />

                {/* Top row — sport label · level tag */}
                <div className="relative z-10 flex items-start justify-between">
                    <p
                        className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                        style={{ color: fg, opacity: 0.6 }}
                    >
                        {sportLabel}
                    </p>
                    <span
                        className="rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur-sm"
                        style={{
                            backgroundColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.7)',
                            color: fg,
                        }}
                    >
                        {levelLabel}
                    </span>
                </div>

                {/* Body — numeral anchored next to the goal sentence */}
                <div className="relative z-10 mt-6 flex items-start gap-5">
                    <div className="flex shrink-0 flex-col items-start leading-none">
                        <span
                            className="font-semibold tabular-nums tracking-[-0.04em] transition-transform duration-[600ms] ease-out group-hover:-translate-y-0.5"
                            style={{ fontSize: 'clamp(3.75rem, 6.5vw, 5.5rem)', color: fg, lineHeight: 0.85 }}
                        >
                            {plan.durationWeeks}
                        </span>
                        <span
                            className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.2em]"
                            style={{ color: fg, opacity: 0.6 }}
                        >
                            {plan.durationWeeks === 1 ? 'Week' : 'Weeks'}
                        </span>
                    </div>

                    <p
                        className="line-clamp-4 self-center font-semibold leading-[1.15] tracking-tight"
                        style={{
                            fontSize: 'clamp(1.05rem, 1.4vw, 1.2rem)',
                            color:    fg,
                            opacity:  isDark ? 0.95 : 0.88,
                        }}
                        title={plan.goal}
                    >
                        {plan.goal}
                    </p>
                </div>

                {/* Bottom row — cadence inside the tinted card */}
                <div
                    className="relative z-10 mt-6 flex items-center justify-between border-t pt-4 text-[11px] font-semibold uppercase tracking-[0.16em]"
                    style={{ borderColor: isDark ? 'rgba(255,255,255,0.18)' : 'rgba(17,17,17,0.12)' }}
                >
                    <span style={{ color: fg, opacity: 0.75 }}>{daysLabel}</span>
                    <span style={{ color: fg, opacity: 0.5 }}>{plan.durationWeeks * plan.daysPerWeekMin}+ sessions</span>
                </div>
            </div>

            {/* Below the card — title + focus + arrow, mirrors EventCard */}
            <div className="mt-4 px-0.5">
                <h3 className="text-lg font-semibold leading-[1.2] tracking-tight text-charcoal line-clamp-2">
                    {plan.title}
                </h3>

                <div className="mt-3 flex items-center justify-between gap-4 border-t border-charcoal/10 pt-3">
                    <span className="line-clamp-1 text-sm text-charcoal/70">
                        {focusLine ? (
                            <>
                                <span className="text-charcoal/50">Focus </span>
                                <span className="font-medium text-charcoal/80">{focusLine}</span>
                            </>
                        ) : (
                            <span className="text-charcoal/50">Structured weekly plan</span>
                        )}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-charcoal">
                        View
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                </div>
            </div>
        </Link>
    );
}
