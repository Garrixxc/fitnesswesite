// src/lib/__tests__/rate-limit.test.ts
// Unit tests for the in-memory rate limiter (src/lib/rate-limit.ts)
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// We need to reload the module fresh each test to reset the in-memory store.
// Use dynamic imports + vi.resetModules() for isolation.

describe('rateLimit', () => {
    beforeEach(() => {
        vi.resetModules();
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('allows the first request and returns remaining correctly', async () => {
        const { rateLimit } = await import('../rate-limit');
        const result = rateLimit('user1', 'test-action', 5);
        expect(result.ok).toBe(true);
        expect(result.remaining).toBe(4);
    });

    it('counts consecutive requests within the window', async () => {
        const { rateLimit } = await import('../rate-limit');
        rateLimit('user2', 'test-action', 3); // 1 used
        rateLimit('user2', 'test-action', 3); // 2 used
        const third = rateLimit('user2', 'test-action', 3); // 3 used — at limit
        expect(third.ok).toBe(true);
        expect(third.remaining).toBe(0);

        const fourth = rateLimit('user2', 'test-action', 3); // 4 — over limit
        expect(fourth.ok).toBe(false);
    });

    it('resets after the time window expires', async () => {
        const { rateLimit } = await import('../rate-limit');
        // Exhaust the limit
        rateLimit('user3', 'test-action', 2);
        rateLimit('user3', 'test-action', 2);
        const over = rateLimit('user3', 'test-action', 2);
        expect(over.ok).toBe(false);

        // Advance time past the 1-minute window
        vi.advanceTimersByTime(61_000);

        // Should be reset now
        const afterReset = rateLimit('user3', 'test-action', 2);
        expect(afterReset.ok).toBe(true);
    });

    it('tracks different user+action keys independently', async () => {
        const { rateLimit } = await import('../rate-limit');
        rateLimit('userA', 'action-x', 1); // exhausted for userA
        const userAResult = rateLimit('userA', 'action-x', 1);
        expect(userAResult.ok).toBe(false);

        // Different user — should still be ok
        const userBResult = rateLimit('userB', 'action-x', 1);
        expect(userBResult.ok).toBe(true);
    });

    it('uses the default max when no max argument is passed', async () => {
        const { rateLimit } = await import('../rate-limit');
        const result = rateLimit('user4', 'test-action');
        expect(result.ok).toBe(true);
        // Default max is 20, so remaining should be 19
        expect(result.remaining).toBe(19);
    });
});
