/**
 * Calorie estimation logic based on MET (Metabolic Equivalent of Task)
 */

export type Intensity = 'Easy' | 'Standard' | 'Beast';
export type Pace = 'Slow' | 'Normal' | 'Fast';

export const INTENSITY_MULTIPLIER: Record<Intensity, number> = {
    Easy: 0.9,
    Standard: 1.0,
    Beast: 1.15,
};

export const PACE_SECONDS_PER_REP: Record<Pace, number> = {
    Slow: 4.5,
    Normal: 3.0,
    Fast: 1.8,
};

export interface FitnessProfile {
    weightKg: number;
    age: number;
    heightCm: number;
    sex?: 'MALE' | 'FEMALE' | 'OTHER' | null;
}

export interface WorkoutStep {
    stepType: 'TIMER' | 'REPS' | 'REST';
    durationSeconds?: number | null;
    reps?: number | null;
    metValue?: number | null;
}

/**
 * Standard ACSM formula for calories burned per minute:
 * Calories/min = (MET * 3.5 * weightKg) / 200
 */
export function calculateCaloriesPerMinute(met: number, weightKg: number): number {
    return (met * 3.5 * weightKg) / 200;
}

/**
 * Estimates duration in minutes for a workout step
 */
export function estimateStepDurationMinutes(step: WorkoutStep, pace: Pace = 'Normal'): number {
    if (step.stepType === 'TIMER' || step.stepType === 'REST') {
        return (step.durationSeconds || 0) / 60;
    }
    if (step.stepType === 'REPS') {
        const reps = step.reps || 0;
        return (reps * PACE_SECONDS_PER_REP[pace]) / 60;
    }
    return 0;
}

/**
 * Calculates estimated calories for a single segment
 */
export function estimateSegmentCalories(
    step: WorkoutStep,
    userProfile: FitnessProfile,
    intensity: Intensity = 'Standard',
    pace: Pace = 'Normal'
): number {
    const met = step.metValue || 5.0; // Default MET if missing
    const intensityMet = met * INTENSITY_MULTIPLIER[intensity];
    const durationMinutes = estimateStepDurationMinutes(step, pace);

    return calculateCaloriesPerMinute(intensityMet, userProfile.weightKg) * durationMinutes;
}

/**
 * Calculates total estimated calories for a full workout
 */
export function estimateWorkoutCalories(
    steps: WorkoutStep[],
    userProfile: FitnessProfile,
    intensity: Intensity = 'Standard',
    pace: Pace = 'Normal'
): number {
    return steps.reduce((total, step) => {
        return total + estimateSegmentCalories(step, userProfile, intensity, pace);
    }, 0);
}
