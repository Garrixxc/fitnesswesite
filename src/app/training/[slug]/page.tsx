'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { TrainingPlanDetail, MOTIVATIONAL_QUOTES } from '@/types/training';
import { WeekAccordion } from '../_components/WeekAccordion';
import { ArrowLeft, Calendar, Target, TrendingUp, Share2, Bookmark } from 'lucide-react';

export default function TrainingPlanDetailPage() {
    const params = useParams();
    const router = useRouter();
    const slug = params.slug as string;

    const [plan, setPlan] = useState<TrainingPlanDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [currentQuote, setCurrentQuote] = useState(0);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const fetchPlanLocal = async () => {
            try {
                setLoading(true);
                const res = await fetch(`/api/training/plans/${slug}`);

                if (res.status === 404) {
                    setError(true);
                    return;
                }

                const data = await res.json();
                setPlan(data.plan);
            } catch (error) {
                console.error('Failed to fetch plan:', error);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchPlanLocal();

        // Check if plan is saved in localStorage
        const savedPlans = JSON.parse(localStorage.getItem('savedTrainingPlans') || '[]');
        setSaved(savedPlans.includes(slug));

        // Rotate motivational quote every 10 seconds
        const quoteInterval = setInterval(() => {
            setCurrentQuote((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length);
        }, 10000);

        return () => clearInterval(quoteInterval);
    }, [slug]);

    const handleSavePlan = () => {
        const savedPlans = JSON.parse(localStorage.getItem('savedTrainingPlans') || '[]');
        if (saved) {
            // Remove from saved
            const updated = savedPlans.filter((s: string) => s !== slug);
            localStorage.setItem('savedTrainingPlans', JSON.stringify(updated));
            setSaved(false);
        } else {
            // Add to saved
            savedPlans.push(slug);
            localStorage.setItem('savedTrainingPlans', JSON.stringify(savedPlans));
            setSaved(true);
        }
    };

    const handleShare = async () => {
        const url = window.location.href;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: plan?.title,
                    text: plan?.goal,
                    url,
                });
            } catch {
                // User cancelled or error
                console.log('Share cancelled');
            }
        } else {
            // Fallback: copy to clipboard
            await navigator.clipboard.writeText(url);
            alert('Link copied to clipboard!');
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-warm-beige/30">
                <div className="text-xl text-charcoal/60">Loading plan...</div>
            </div>
        );
    }

    if (error || !plan) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-warm-beige/30 px-6">
                <h1 className="text-4xl font-bold text-charcoal">Plan Not Found</h1>
                <p className="mt-4 text-charcoal/60">The training plan you&apos;re looking for doesn&apos;t exist.</p>
                <button
                    onClick={() => router.push('/training')}
                    className="mt-8 rounded-full bg-charcoal px-6 py-3 font-semibold text-white transition-all hover:bg-primary active:scale-95"
                >
                    Browse All Plans
                </button>
            </div>
        );
    }

    const peakLongRun = plan.weeks.reduce((max, week) => {
        const metric = week.longRunMetric || '';
        return metric.length > max.length ? metric : max;
    }, '');

    return (
        <div className="min-h-screen bg-warm-beige/30 pb-32 md:pb-8">
            {/* Hero Section */}
            <section className="border-b border-charcoal/10 bg-white">
                <div className="mx-auto max-w-5xl px-6 py-12">
                    {/* Back Button */}
                    <button
                        onClick={() => router.push('/training')}
                        className="mb-6 flex items-center gap-2 text-sm font-medium text-charcoal/70 transition-colors hover:text-primary"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Training Plans
                    </button>

                    {/* Title & Level */}
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <div className="mb-3 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold uppercase tracking-wide text-primary">
                                {plan.level}
                            </div>
                            <h1 className="text-4xl font-bold tracking-tight text-charcoal md:text-5xl">
                                {plan.title}
                            </h1>
                            <p className="mt-4 text-lg text-charcoal/70">{plan.goal}</p>
                        </div>
                    </div>

                    {/* Motivational Quote */}
                    <div className="mt-8 rounded-2xl bg-primary/5 p-6">
                        <p className="font-handwriting text-xl text-charcoal">
                            &quot;{MOTIVATIONAL_QUOTES[currentQuote]}&quot;
                        </p>
                    </div>
                </div>
            </section>

            {/* At a Glance */}
            <section className="border-b border-charcoal/10 bg-white py-8">
                <div className="mx-auto max-w-5xl px-6">
                    <h2 className="mb-6 text-sm font-bold uppercase tracking-wide text-charcoal/40">
                        At a Glance
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-2xl bg-warm-beige/20 p-6">
                            <Calendar className="mb-3 h-6 w-6 text-primary" />
                            <div className="text-2xl font-bold text-charcoal">{plan.durationWeeks} weeks</div>
                            <div className="mt-1 text-sm text-charcoal/60">Duration</div>
                        </div>
                        <div className="rounded-2xl bg-warm-beige/20 p-6">
                            <Target className="mb-3 h-6 w-6 text-primary" />
                            <div className="text-2xl font-bold text-charcoal">
                                {plan.daysPerWeekMin}-{plan.daysPerWeekMax} days
                            </div>
                            <div className="mt-1 text-sm text-charcoal/60">Per Week</div>
                        </div>
                        <div className="rounded-2xl bg-warm-beige/20 p-6">
                            <TrendingUp className="mb-3 h-6 w-6 text-primary" />
                            <div className="text-2xl font-bold text-charcoal">{plan.focusAreas.length}</div>
                            <div className="mt-1 text-sm text-charcoal/60">Focus Areas</div>
                        </div>
                        <div className="rounded-2xl bg-warm-beige/20 p-6">
                            <TrendingUp className="mb-3 h-6 w-6 text-primary" />
                            <div className="text-2xl font-bold text-charcoal">{peakLongRun}</div>
                            <div className="mt-1 text-sm text-charcoal/60">Peak Long Run</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Week-by-Week */}
            <section className="px-6 py-12">
                <div className="mx-auto max-w-5xl">
                    <h2 className="mb-8 text-3xl font-bold text-charcoal">Week-by-Week Plan</h2>
                    <WeekAccordion weeks={plan.weeks} />
                </div>
            </section>

            {/* Sticky Bottom Bar - Mobile */}
            <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-charcoal/10 bg-white p-4 md:hidden">
                <div className="flex gap-3">
                    <button
                        onClick={() => router.push('/training')}
                        className="flex-1 rounded-full border border-charcoal/20 bg-white py-3 font-semibold text-charcoal transition-all active:scale-95"
                    >
                        Back
                    </button>
                    <button
                        onClick={handleSavePlan}
                        className={`flex-1 rounded-full py-3 font-semibold transition-all active:scale-95 ${saved
                            ? 'bg-primary/10 text-primary'
                            : 'bg-charcoal text-white'
                            }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                            {saved ? 'Saved' : 'Save Plan'}
                        </div>
                    </button>
                    <button
                        onClick={handleShare}
                        className="flex-shrink-0 rounded-full bg-charcoal px-4 py-3 text-white transition-all active:scale-95"
                    >
                        <Share2 className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
