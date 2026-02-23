// src/lib/__tests__/rate-limit.test.ts
// Unit tests for the Postgres-backed rate limiter (src/lib/rate-limit.ts)
// The underlying DB call is mocked so tests remain fast and isolated.
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the security/rateLimit module that rate-limit.ts wraps
vi.mock('@/lib/security/rateLimit', () => ({
    rateLimit: vi.fn(),
}));

import { rateLimit as dbRateLimit } from '@/lib/security/rateLimit';
import { rateLimit } from '../rate-limit';

const mockDbRateLimit = vi.mocked(dbRateLimit);

describe('rateLimit (DB-backed wrapper)', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('returns ok=true and correct remaining when DB says success', async () => {
        mockDbRateLimit.mockResolvedValueOnce({
            success: true,
            remaining: 4,
            reset: new Date(),
        });

        const result = await rateLimit('user1', 'test-action', 5);
        expect(result.ok).toBe(true);
        expect(result.remaining).toBe(4);
    });

    it('returns ok=false when DB says rate limit exceeded', async () => {
        mockDbRateLimit.mockResolvedValueOnce({
            success: false,
            remaining: 0,
            reset: new Date(),
        });

        const result = await rateLimit('user2', 'test-action', 3);
        expect(result.ok).toBe(false);
        expect(result.remaining).toBe(0);
    });

    it('passes the correct key format to db rateLimit', async () => {
        mockDbRateLimit.mockResolvedValueOnce({
            success: true,
            remaining: 9,
            reset: new Date(),
        });

        await rateLimit('userA', 'create-event', 10, 60);

        expect(mockDbRateLimit).toHaveBeenCalledWith({
            key: 'create-event:userA',
            limit: 10,
            windowSeconds: 60,
        });
    });

    it('uses the default max (20) when no max argument is passed', async () => {
        mockDbRateLimit.mockResolvedValueOnce({
            success: true,
            remaining: 19,
            reset: new Date(),
        });

        await rateLimit('user4', 'test-action');

        expect(mockDbRateLimit).toHaveBeenCalledWith(
            expect.objectContaining({ limit: 20 })
        );
    });

    it('uses default 60-second window when not specified', async () => {
        mockDbRateLimit.mockResolvedValueOnce({
            success: true,
            remaining: 9,
            reset: new Date(),
        });

        await rateLimit('user5', 'test-action', 10);

        expect(mockDbRateLimit).toHaveBeenCalledWith(
            expect.objectContaining({ windowSeconds: 60 })
        );
    });
});
