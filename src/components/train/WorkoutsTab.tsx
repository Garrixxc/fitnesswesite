'use client';

import { useState, useEffect } from 'react';
import { WorkoutCard } from '@/app/workouts/_components/WorkoutCard';
import { DifficultyFilter } from '@/app/workouts/_components/DifficultyFilter';
import { EmptyState } from '@/components/ui/EmptyState';

interface WorkoutSummary {
    id: string;
    slug: string;
    title: string;
    tagline: string;
    difficulty: string;
    durationEstimate: string;
    steps: { stepType: string }[];
}

function DumbbellIllustration() {
    return (
        <svg width="96" height="96" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            {/* Left plate */}
            <rect x="6" y="32" width="14" height="32" rx="6" fill="currentColor" opacity=".4" />
            {/* Left collar */}
            <rect x="20" y="38" width="8" height="20" rx="4" fill="currentColor" opacity=".6" />
            {/* Bar */}
            <rect x="28" y="44" width="40" height="8" rx="4" fill="currentColor" />
            {/* Right collar */}
            <rect x="68" y="38" width="8" height="20" rx="4" fill="currentColor" opacity=".6" />
            {/* Right plate */}
            <rect x="76" y="32" width="14" height="32" rx="6" fill="currentColor" opacity=".4" />
        </svg>
    );
}

export function WorkoutsTab() {
    const [programs, setPrograms]   = useState<WorkoutSummary[]>([]);
    const [loading, setLoading]     = useState(true);
    const [difficulty, setDifficulty] = useState<string | null>(null);

    useEffect(() => {
        fetchPrograms();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [difficulty]);

    const fetchPrograms = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (difficulty) params.append('difficulty', difficulty);
            const url = `/api/workouts${params.toString() ? `?${params.toString()}` : ''}`;
            const res = await fetch(url);
            const data = await res.json();
            setPrograms(data.programs || []);
        } catch (error) {
            console.error('Failed to fetch workouts:', error);
            setPrograms([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Filter bar */}
            <div className="border-b border-charcoal/10 bg-white py-6">
                <div className="mx-auto max-w-7xl px-6">
                    <DifficultyFilter selected={difficulty} onSelect={setDifficulty} />
                </div>
            </div>

            {/* Workouts grid */}
            <section className="px-6 py-16 md:py-20">
                <div className="mx-auto max-w-7xl">
                    {loading ? (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="h-72 animate-pulse rounded-3xl bg-charcoal/5" />
                            ))}
                        </div>
                    ) : programs.length === 0 ? (
                        <EmptyState
                            icon={<DumbbellIllustration />}
                            headline="Workouts coming soon"
                            subtext="Zero equipment. Zero excuses. Hang tight."
                        />
                    ) : (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {programs.map(program => (
                                <WorkoutCard key={program.id} program={program} />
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
                            What&apos;s Inside Each Workout
                        </h2>
                    </div>
                    <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            { title: 'Guided Timers',      description: 'Auto-counting timers for every timed step so you never lose track.' },
                            { title: 'Auto-Advance',       description: 'Steps flow seamlessly — rest periods start automatically.' },
                            { title: 'Rep Tracking',       description: 'Tap "Done" when you finish your reps to move to the next step.' },
                            { title: 'Completion History', description: 'Every workout you finish is saved to your profile.' },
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
