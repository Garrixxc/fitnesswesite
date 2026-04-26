/// <reference types="vitest/globals" />
import {
    calculateCaloriesPerMinute,
    estimateStepDurationMinutes,
    estimateWorkoutCalories,
    FitnessProfile,
    WorkoutStep
} from '../calories';

describe('Calorie Estimation Logic', () => {
    const mockProfile: FitnessProfile = {
        weightKg: 70, // Standard 70kg person
        age: 30,
        heightCm: 175,
        sex: 'MALE',
    };

    test('calculateCaloriesPerMinute matches standard formula', () => {
        // (MET 5.0 * 3.5 * 70kg) / 200 = 6.125
        expect(calculateCaloriesPerMinute(5.0, 70)).toBeCloseTo(6.125);
    });

    test('estimateStepDurationMinutes handles TIMER and REPS', () => {
        const timerStep: WorkoutStep = { stepType: 'TIMER', durationSeconds: 60 };
        expect(estimateStepDurationMinutes(timerStep)).toBe(1.0);

        const epsStep: WorkoutStep = { stepType: 'REPS', reps: 10 };
        // Normal pace = 3.0s/rep. 10 * 3 = 30s = 0.5 min
        expect(estimateStepDurationMinutes(epsStep, 'Normal')).toBe(0.5);

        // Fast pace = 1.8s/rep. 10 * 1.8 = 18s = 0.3 min
        expect(estimateStepDurationMinutes(epsStep, 'Fast')).toBe(0.3);
    });

    test('estimateWorkoutCalories aggragates segments correctly', () => {
        const steps: WorkoutStep[] = [
            { stepType: 'TIMER', durationSeconds: 60, metValue: 10.0 }, // HIIT (High Knees)
            { stepType: 'REST', durationSeconds: 60, metValue: 1.0 },   // Rest
        ];

        // HIIT: (10 * 3.5 * 70) / 200 * 1.0min = 12.25
        // Rest: (1 * 3.5 * 70) / 200 * 1.0min = 1.225
        // Total: 13.475
        expect(estimateWorkoutCalories(steps, mockProfile)).toBeCloseTo(13.475);
    });

    test('intensity multipliers scale results', () => {
        const steps: WorkoutStep[] = [{ stepType: 'TIMER', durationSeconds: 60, metValue: 10.0 }];

        const standard = estimateWorkoutCalories(steps, mockProfile, 'Standard');
        const beast = estimateWorkoutCalories(steps, mockProfile, 'Beast');
        const easy = estimateWorkoutCalories(steps, mockProfile, 'Easy');

        expect(beast).toBeGreaterThan(standard);
        expect(easy).toBeLessThan(standard);
        expect(beast / standard).toBeCloseTo(1.15);
        expect(easy / standard).toBeCloseTo(0.9);
    });
});
