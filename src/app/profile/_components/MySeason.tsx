'use client';

import Link from 'next/link';
import { Calendar, Target, Sparkles } from 'lucide-react';

const TRAINING_FOCUS_OPTIONS = [
    { value: 'building-base', label: 'Building base' },
    { value: 'speed-work', label: 'Speed work' },
    { value: 'race-prep', label: 'Race prep' },
    { value: 'recovery', label: 'Recovery' },
    { value: 'off-season', label: 'Off-season' },
];

interface MySeasonProps {
    nextEvent: {
        id: string;
        slug: string;
        title: string;
        sport: string;
        startDate: string;
        location: string;
        city: string | null;
        coverImage: string | null;
    } | null;
    trainingFocus: string | null;
    monthIntention: string | null;
    onTrainingFocusChange: (focus: string | null) => void;
    onMonthIntentionChange: (intention: string) => void;
}

export function MySeason({
    nextEvent,
    trainingFocus,
    monthIntention,
    onTrainingFocusChange,
    onMonthIntentionChange,
}: MySeasonProps) {
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    return (
        <div className="space-y-6">
            {/* Next Event */}
            <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm md:p-8">
                <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                        <Calendar className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="text-lg font-bold text-charcoal">Next Event</h3>
                </div>

                {nextEvent ? (
                    <Link
                        href={`/events/${nextEvent.slug}`}
                        className="group block rounded-2xl border border-charcoal/10 bg-light-grey/30 p-4 transition-all hover:border-primary/30 hover:bg-primary/5"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <h4 className="font-semibold text-charcoal group-hover:text-primary">
                                    {nextEvent.title}
                                </h4>
                                <p className="mt-1 text-sm text-charcoal/60">
                                    {formatDate(nextEvent.startDate)} • {nextEvent.location}
                                </p>
                                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-charcoal">
                                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                                    {nextEvent.sport}
                                </div>
                            </div>
                        </div>
                    </Link>
                ) : (
                    <div className="rounded-2xl border-2 border-dashed border-charcoal/10 bg-light-grey/30 p-6 text-center">
                        <p className="text-sm text-charcoal/60">
                            Save events to see your next upcoming event here
                        </p>
                        <Link
                            href="/events"
                            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                        >
                            Browse Events →
                        </Link>
                    </div>
                )}
            </div>

            {/* Training Focus & Month Intention */}
            <div className="grid gap-6 md:grid-cols-2">
                {/* Training Focus */}
                <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                            <Target className="h-5 w-5 text-primary" />
                        </div>
                        <h3 className="text-lg font-bold text-charcoal">Training Focus</h3>
                    </div>

                    <select
                        value={trainingFocus || ''}
                        onChange={(e) => onTrainingFocusChange(e.target.value || null)}
                        className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                        <option value="">Select your focus...</option>
                        {TRAINING_FOCUS_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Month Intention */}
                <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                            <Sparkles className="h-5 w-5 text-primary" />
                        </div>
                        <h3 className="text-lg font-bold text-charcoal">This Month's Intention</h3>
                    </div>

                    <input
                        type="text"
                        value={monthIntention || ''}
                        onChange={(e) => onMonthIntentionChange(e.target.value)}
                        placeholder="e.g., Run 3x per week"
                        className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                </div>
            </div>
        </div>
    );
}
