'use client';

import { useState, useEffect } from 'react';
import { TrainingPlanSummary } from '@/types/training';
import { TrainingPlanCard } from './_components/TrainingPlanCard';
import { FilterBar } from './_components/FilterBar';

export default function TrainingPage() {
    const [plans, setPlans] = useState<TrainingPlanSummary[]>([]);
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

            setPlans(data.plans || []);
            setFilteredPlans(data.plans || []);
        } catch (error) {
            console.error('Failed to fetch plans:', error);
            setPlans([]);
            setFilteredPlans([]);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (filters: { sport?: string; level?: string }) => {
        fetchPlans(filters);
    };

    return (
        <div className="min-h-screen bg-warm-beige/30 text-charcoal">
            {/* Hero Section */}
            <section className="relative overflow-hidden border-b border-charcoal/10 bg-white pb-16 pt-12 md:pb-24 md:pt-20">
                <div className="absolute inset-0 -z-10 bg-grid-light opacity-60" />
                <div className="relative mx-auto max-w-7xl px-6">
                    <div className="text-center">
                        <h1 className="text-5xl font-bold tracking-tight text-charcoal sm:text-7xl lg:text-8xl">
                            Training <span className="font-handwriting text-primary">Plans</span>
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-xl text-charcoal/60">
                            Expert-designed training programs for every distance and fitness level. Built for the ones who show up.
                        </p>
                    </div>
                </div>
            </section>

            {/* Filter Section */}
            <section className="border-b border-charcoal/10 bg-white py-8">
                <div className="mx-auto max-w-7xl px-6">
                    <FilterBar onFilterChange={handleFilterChange} />
                </div>
            </section>

            {/* Plans Grid */}
            <section className="px-6 py-16 md:py-24">
                <div className="mx-auto max-w-7xl">
                    {loading ? (
                        <div className="text-center text-charcoal/60">Loading plans...</div>
                    ) : filteredPlans.length === 0 ? (
                        <div className="text-center text-charcoal/60">
                            No training plans found. Try adjusting your filters.
                        </div>
                    ) : (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredPlans.map((plan) => (
                                <TrainingPlanCard key={plan.id} plan={plan} />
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
                            What's Included in Every Plan
                        </h2>
                    </div>

                    <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            {
                                title: 'Week-by-Week Structure',
                                description: 'Clear weekly progression with key sessions identified',
                            },
                            {
                                title: 'Day-by-Day Workouts',
                                description: 'Detailed workouts with exact durations and intensities',
                            },
                            {
                                title: 'Progressive Training',
                                description: 'Gradual increase in volume for safe adaptation',
                            },
                            {
                                title: 'Expert Guidance',
                                description: 'Tips and notes from certified coaches',
                            },
                        ].map((feature, idx) => (
                            <div key={idx} className="rounded-3xl border border-charcoal/10 p-8 transition-all hover:border-primary/20 hover:bg-warm-beige/20">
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
