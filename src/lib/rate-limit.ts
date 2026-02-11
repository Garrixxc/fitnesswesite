// src/lib/rate-limit.ts
// Simple in-memory rate limiter (per-user, per-minute)
// For production at scale, swap to Redis-backed (e.g. upstash/ratelimit)

const store = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60_000; // 1 minute
const DEFAULT_MAX = 20; // requests per window

export function rateLimit(
    userId: string,
    action: string,
    max: number = DEFAULT_MAX
): { ok: boolean; remaining: number } {
    const key = `${action}:${userId}`;
    const now = Date.now();
    const entry = store.get(key);

    if (!entry || now > entry.resetAt) {
        store.set(key, { count: 1, resetAt: now + WINDOW_MS });
        return { ok: true, remaining: max - 1 };
    }

    if (entry.count >= max) {
        return { ok: false, remaining: 0 };
    }

    entry.count++;
    return { ok: true, remaining: max - entry.count };
}

// Cleanup stale entries every 5 minutes
setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store) {
        if (now > entry.resetAt) store.delete(key);
    }
}, 5 * 60_000);
