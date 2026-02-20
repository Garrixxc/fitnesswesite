// src/lib/analytics.ts
// Lightweight analytics stub — logs in dev, ready to plug into real analytics later.

type AnalyticsEvent =
    | 'workout_started'
    | 'step_completed'
    | 'workout_completed';

interface AnalyticsProperties {
    userId?: string;
    programId?: string;
    stepIndex?: number;
    totalTimeSeconds?: number;
    stepsCompletedCount?: number;
    [key: string]: unknown;
}

/**
 * Fire an analytics event.
 * Currently logs to console; swap the body for Mixpanel / Amplitude / PostHog later.
 * NEVER log raw emails — only user id + program id.
 */
export function track(event: AnalyticsEvent, properties?: AnalyticsProperties) {
    if (process.env.NODE_ENV === 'development') {
        console.log(`[analytics] ${event}`, properties);
    }
    // TODO: plug into real analytics provider
}
