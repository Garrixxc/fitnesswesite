'use client';

import { useState, useEffect } from 'react';
import { WorkoutCard } from './_components/WorkoutCard';
import { DifficultyFilter } from './_components/DifficultyFilter';

interface WorkoutSummary {
    id: string;
    slug: string;
    title: string;
    tagline: string;
    difficulty: string;
    durationEstimate: string;
    steps: { stepType: string }[];
}

export default function WorkoutsPage() {
    const [programs, setPrograms] = useState<WorkoutSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [difficulty, setDifficulty] = useState<string | null>(null);

    useEffect(() => {
        fetchPrograms();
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
        <div className="min-h-screen bg-warm-beige/30 text-charcoal">
            {/* Hero Section */}
            <section className="relative overflow-hidden border-b border-charcoal/10 bg-white pb-16 pt-12 md:pb-24 md:pt-20">
                <div className="absolute inset-0 -z-10 bg-grid-light opacity-60" />
                <div className="relative mx-auto max-w-7xl px-6">
                    <div className="text-center">
                        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-5 py-2 text-sm font-bold uppercase tracking-wide text-primary">
                            <span>🏠</span> No Equipment Needed
                        </div>
                        <h1 className="text-5xl font-bold tracking-tight text-charcoal sm:text-7xl lg:text-8xl">
                            Home <span className="font-handwriting text-primary">Workouts</span>
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-xl text-charcoal/60">
                            Zero equipment. Zero excuses. Follow guided step-by-step workouts with built-in timers — right from your living room.
                        </p>
                    </div>
                </div>
            </section>

            {/* Filter Section */}
            <section className="border-b border-charcoal/10 bg-white py-8">
                <div className="mx-auto max-w-7xl px-6">
                    <DifficultyFilter selected={difficulty} onSelect={setDifficulty} />
                </div>
            </section>

            {/* Workout Grid */}
            <section className="px-6 py-16 md:py-24">
                <div className="mx-auto max-w-7xl">
                    {loading ? (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="h-72 animate-pulse rounded-3xl bg-charcoal/5" />
                            ))}
                        </div>
                    ) : programs.length === 0 ? (
                        <div className="py-20 text-center text-charcoal/60">
                            No workouts found. Try adjusting your filters.
                        </div>
                    ) : (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {programs.map((program) => (
                                <WorkoutCard key={program.id} program={program} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Features Section */}
            <section className="border-t border-charcoal/10 bg-white px-6 py-20 md:py-28">
                <div className="mx-auto max-w-7xl">
                    <div className="text-center">
                        <h2 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl lg:text-5xl">
                            What&apos;s Inside Each Workout
                        </h2>
                    </div>
                    <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            {
                                icon: '⏱️',
                                title: 'Guided Timers',
                                description: 'Auto-counting timers for every timed step so you never lose track.',
                            },
                            {
                                icon: '🔄',
                                title: 'Auto-Advance',
                                description: 'Steps flow seamlessly — rest periods start automatically.',
                            },
                            {
                                icon: '✅',
                                title: 'Rep Tracking',
                                description: 'Tap "Done" when you finish your reps to move to the next step.',
                            },
                            {
                                icon: '📊',
                                title: 'Completion History',
                                description: 'Every workout you finish is saved to your profile.',
                            },
                        ].map((feature, idx) => (
                            <div
                                key={idx}
                                className="rounded-3xl border border-charcoal/10 p-8 transition-all hover:border-primary/20 hover:bg-warm-beige/20"
                            >
                                <div className="mb-4 text-3xl">{feature.icon}</div>
                                <h3 className="text-lg font-bold text-charcoal">{feature.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-charcoal/60">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
