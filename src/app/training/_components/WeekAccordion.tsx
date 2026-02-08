'use client';

import { useState } from 'react';
import { TrainingWeekDetail, DAYS_OF_WEEK } from '@/types/training';
import { ChevronDown, ChevronUp } from 'lucide-react';

type Props = {
    weeks: TrainingWeekDetail[];
};

export function WeekAccordion({ weeks }: Props) {
    const [openWeeks, setOpenWeeks] = useState<Set<number>>(new Set([1])); // Week 1 open by default

    const toggleWeek = (weekNumber: number) => {
        setOpenWeeks((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(weekNumber)) {
                newSet.delete(weekNumber);
            } else {
                newSet.add(weekNumber);
            }
            return newSet;
        });
    };

    return (
        <div className="space-y-4">
            {weeks.map((week) => {
                const isOpen = openWeeks.has(week.weekNumber);

                return (
                    <div
                        key={week.id}
                        className="overflow-hidden rounded-2xl border border-charcoal/10 bg-white"
                    >
                        {/* Week Header */}
                        <button
                            onClick={() => toggleWeek(week.weekNumber)}
                            className="flex w-full items-center justify-between p-6 text-left transition-colors hover:bg-warm-beige/10"
                        >
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-charcoal">Week {week.weekNumber}</h3>
                                <p className="mt-1 text-sm text-charcoal/60">
                                    Long Run: {week.longRunMetric || 'N/A'}
                                </p>
                            </div>
                            <div className="ml-4">
                                {isOpen ? (
                                    <ChevronUp className="h-5 w-5 text-charcoal/40" />
                                ) : (
                                    <ChevronDown className="h-5 w-5 text-charcoal/40" />
                                )}
                            </div>
                        </button>

                        {/* Week Content */}
                        {isOpen && (
                            <div className="border-t border-charcoal/5 p-6">
                                {/* Key Sessions */}
                                <div className="mb-6">
                                    <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-charcoal/40">
                                        Key Sessions
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {week.keySessions.map((session, idx) => (
                                            <span
                                                key={idx}
                                                className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
                                            >
                                                {session}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Workouts */}
                                <div className="mb-6">
                                    <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-charcoal/40">
                                        Workouts
                                    </h4>
                                    <div className="space-y-2">
                                        {week.workouts.map((workout) => (
                                            <div
                                                key={workout.id}
                                                className="flex items-start gap-3 rounded-xl bg-warm-beige/20 p-4"
                                            >
                                                <div className="flex-shrink-0">
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-xs font-bold text-charcoal">
                                                        {DAYS_OF_WEEK[workout.dayOfWeek]}
                                                    </div>
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-semibold text-charcoal">
                                                            {workout.workoutType === WORKOUT_TYPE.EASY
                                                                ? '🏃 Easy Run'
                                                                : workout.workoutType === 'TEMPO'
                                                                    ? '⚡ Tempo'
                                                                    : workout.workoutType === 'INTERVAL'
                                                                        ? '🔥 Intervals'
                                                                        : workout.workoutType === 'LONG'
                                                                            ? '🎯 Long Run'
                                                                            : workout.workoutType === 'SWIM'
                                                                                ? '🏊 Swim'
                                                                                : workout.workoutType === 'BIKE'
                                                                                    ? '🚴 Bike'
                                                                                    : workout.workoutType === 'BRICK'
                                                                                        ? '🧱 Brick'
                                                                                        : workout.workoutType === 'CROSS_TRAIN'
                                                                                            ? '🏋️ Cross Train'
                                                                                            : workout.workoutType === 'STRENGTH'
                                                                                                ? '💪 Strength'
                                                                                                : '📝 ' + workout.workoutType}
                                                        </span>
                                                        <span className="text-sm font-medium text-charcoal/60">
                                                            {workout.durationOrDistance}
                                                        </span>
                                                        <span
                                                            className={`rounded-full px-2 py-0.5 text-xs font-bold ${workout.intensity === 'EASY'
                                                                    ? 'bg-green-100 text-green-700'
                                                                    : workout.intensity === 'MODERATE'
                                                                        ? 'bg-yellow-100 text-yellow-700'
                                                                        : 'bg-red-100 text-red-700'
                                                                }`}
                                                        >
                                                            {workout.intensity}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 text-sm text-charcoal/60">{workout.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Notes */}
                                {week.notes && (
                                    <div className="rounded-xl bg-blue-50 p-4">
                                        <h4 className="mb-2 text-sm font-bold text-charcoal">Coach's Note</h4>
                                        <p className="text-sm leading-relaxed text-charcoal/70">{week.notes}</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

// Workout type constants for easier comparison
const WORKOUT_TYPE = {
    EASY: 'EASY',
    TEMPO: 'TEMPO',
    INTERVAL: 'INTERVAL',
    LONG: 'LONG',
    SWIM: 'SWIM',
    BIKE: 'BIKE',
    BRICK: 'BRICK',
    CROSS_TRAIN: 'CROSS_TRAIN',
    STRENGTH: 'STRENGTH',
    REST: 'REST',
};
