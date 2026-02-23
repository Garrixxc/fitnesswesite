// src/lib/rate-limit.ts
// Serverless-safe DB-backed rate limiter (wraps security/rateLimit.ts).
// Replaces the previous in-memory implementation that reset on every cold start.

import {
    rateLimit as dbRateLimit,
} from "@/lib/security/rateLimit";

const WINDOW_SECONDS = 60; // 1 minute
const DEFAULT_MAX = 20; // requests per window

/**
 * Rate-limit a user+action pair using the Postgres-backed store.
 * Serverless-safe: state persists across function instances.
 *
 * @returns Promise<{ ok: boolean; remaining: number }>
 */
export async function rateLimit(
    userId: string,
    action: string,
    max: number = DEFAULT_MAX,
    windowSeconds: number = WINDOW_SECONDS
): Promise<{ ok: boolean; remaining: number }> {
    const result = await dbRateLimit({
        key: `${action}:${userId}`,
        limit: max,
        windowSeconds,
    });
    return { ok: result.success, remaining: result.remaining };
}
