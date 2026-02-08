// Training Plan types

export type TrainingPlanSummary = {
    id: string;
    title: string;
    slug: string;
    sport: string;
    level: string;
    durationWeeks: number;
    daysPerWeekMin: number;
    daysPerWeekMax: number;
    goal: string;
    tags: string[];
    focusAreas: string[];
    coverImage: string | null;
};

export type TrainingPlanDetail = {
    id: string;
    title: string;
    slug: string;
    sport: string;
    level: string;
    description: string | null;
    goal: string;
    durationWeeks: number;
    daysPerWeekMin: number;
    daysPerWeekMax: number;
    tags: string[];
    focusAreas: string[];
    coverImage: string | null;
    weeks: TrainingWeekDetail[];
};

export type TrainingWeekDetail = {
    id: string;
    weekNumber: number;
    keySessions: string[];
    longRunMetric: string | null;
    notes: string | null;
    workouts: TrainingWorkoutDetail[];
};

export type TrainingWorkoutDetail = {
    id: string;
    dayOfWeek: number;
    workoutType: string;
    durationOrDistance: string;
    intensity: string;
    description: string;
};

export const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const MOTIVATIONAL_QUOTES = [
    "The only bad workout is the one that didn't happen.",
    "Trust the process. Trust your training.",
    "It's not about being the best. It's about being better than you were yesterday.",
    "Your body can stand almost anything. It's your mind you have to convince.",
    "The miracle isn't that I finished. The miracle is that I had the courage to start.",
];
