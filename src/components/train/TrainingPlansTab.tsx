'use client';

import { useState, useEffect } from 'react';
import { TrainingPlanSummary } from '@/types/training';
import { TrainingPlanCard } from '@/app/training/_components/TrainingPlanCard';
import { FilterBar } from '@/app/training/_components/FilterBar';
import { TrainingAuthBanner } from '@/app/training/_components/TrainingAuthBanner';
import { EmptyState } from '@/components/ui/EmptyState';

function CalendarIllustration() {
    return (
        <svg width="96" height="96" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect x="8" y="20" width="80" height="68" rx="8" stroke="currentColor" strokeWidth="4" />
            <path d="M8 36h80" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <rect x="28" y="12" width="8" height="16" rx="4" fill="currentColor" />
            <rect x="60" y="12" width="8" height="16" rx="4" fill="currentColor" />
            <rect x="20" y="48" width="8" height="8" rx="2" fill="currentColor" opacity=".4" />
            <rect x="36" y="48" width="8" height="8" rx="2" fill="currentColor" opacity=".4" />
            <rect x="52" y="48" width="8" height="8" rx="2" fill="currentColor" opacity=".4" />
            <rect x="68" y="48" width="8" height="8" rx="2" fill="currentColor" opacity=".4" />
            <rect x="20" y="64" width="8" height="8" rx="2" fill="currentColor" opacity=".4" />
            <rect x="36" y="64" width="8" height="8" rx="2" fill="currentColor" opacity=".4" />
            <rect x="52" y="64" width="8" height="8" rx="2" fill="currentColor" opacity=".2" />
        </svg>
    );
}

export function TrainingPlansTab() {
    const [filteredPlans, setFilteredPlans] = useState<TrainingPlanSummary[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async (filters?: { sport?: string; level?: string }) => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (filters?.sport) params.append('sport', filters.sport);
            if (filters?.level) params.append('level', filters.level);
            const url = `/api/training/plans${params.toString() ? `?${params.toString()}` : ''}`;
            const res = await fetch(url);
            const data = await res.json();
            setFilteredPlans(data.plans || []);
        } catch (error) {
            console.error('Failed to fetch plans:', error);
            setFilteredPlans([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Filter bar */}
            <div className="border-b border-charcoal/10 bg-white py-6">
                <div className="mx-auto max-w-7xl px-6">
                    <FilterBar onFilterChange={fetchPlans} />
                </div>
            </div>

            {/* Plans grid */}
            <section className="px-6 py-16 md:py-20">
                <div className="mx-auto max-w-7xl">
                    <TrainingAuthBanner />
                    {loading ? (
                        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className="animate-pulse">
                                    <div className="h-56 rounded-xl bg-warm-beige/60" />
                                    <div className="mt-4 space-y-2">
                                        <div className="h-5 w-4/5 rounded bg-charcoal/10" />
                                        <div className="mt-3 flex justify-between border-t border-charcoal/10 pt-3">
                                            <div className="h-4 w-32 rounded bg-charcoal/10" />
                                            <div className="h-4 w-12 rounded bg-charcoal/10" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filteredPlans.length === 0 ? (
                        <EmptyState
                            icon={<CalendarIllustration />}
                            headline="No plans yet"
                            subtext="Check back soon — expert plans are coming."
                        />
                    ) : (
                        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredPlans.map(plan => (
                                <TrainingPlanCard key={plan.id} plan={plan} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Features section */}
            <section className="border-t border-charcoal/10 bg-white px-6 py-20 md:py-28">
                <div className="mx-auto max-w-7xl">
                    <div className="text-center">
                        <h2 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl lg:text-5xl">
                            What&apos;s Included in Every Plan
                        </h2>
                    </div>
                    <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            { title: 'Week-by-Week Structure',  description: 'Clear weekly progression with key sessions identified' },
                            { title: 'Day-by-Day Workouts',     description: 'Detailed workouts with exact durations and intensities' },
                            { title: 'Progressive Training',    description: 'Gradual increase in volume for safe adaptation' },
                            { title: 'Expert Guidance',         description: 'Tips and notes from certified coaches' },
                        ].map((f, i) => (
                            <div key={i} className="rounded-3xl border border-charcoal/10 p-8 transition-all hover:border-primary/20 hover:bg-warm-beige/20">
                                <h3 className="text-lg font-bold text-charcoal">{f.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-charcoal/60">{f.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
