// src/lib/__tests__/validators.test.ts
// Unit tests for CreateEventSchema (src/lib/validators/event.ts)
import { describe, it, expect } from 'vitest';
import { CreateEventSchema } from '../validators/event';

// Base valid payload that satisfies all required fields
const VALID_EVENT = {
    title: 'Mumbai Marathon 2026',
    description: 'A large city run through the heart of Mumbai.',
    sport: 'RUN',
    location: 'Azad Maidan, Mumbai',
    startDate: '2026-06-15T06:00:00.000Z',
    registrationMode: 'EXTERNAL',
    externalRegistrationUrl: 'https://register.example.com',
};

describe('CreateEventSchema', () => {
    // ── Valid cases ──────────────────────────────────────────────────────────
    it('accepts a fully valid event payload', () => {
        const result = CreateEventSchema.safeParse(VALID_EVENT);
        expect(result.success).toBe(true);
    });

    it('applies defaults for optional array fields', () => {
        const result = CreateEventSchema.safeParse(VALID_EVENT);
        expect(result.success).toBe(true);
        if (result.success) {
            expect(result.data.tags).toEqual([]);
            expect(result.data.images).toEqual([]);
        }
    });

    it('accepts an INTERNAL registration mode without externalUrl', () => {
        const result = CreateEventSchema.safeParse({
            ...VALID_EVENT,
            registrationMode: 'INTERNAL',
            externalRegistrationUrl: undefined,
        });
        expect(result.success).toBe(true);
    });

    it('accepts optional fields like endDate and capacity', () => {
        const result = CreateEventSchema.safeParse({
            ...VALID_EVENT,
            endDate: '2026-06-15T12:00:00.000Z',
            capacity: 500,
        });
        expect(result.success).toBe(true);
    });

    // ── Invalid cases ────────────────────────────────────────────────────────
    it('rejects events with a missing title', () => {
        const { title: _, ...noTitle } = VALID_EVENT;
        const result = CreateEventSchema.safeParse(noTitle);
        expect(result.success).toBe(false);
    });

    it('rejects titles that are too short (< 3 chars)', () => {
        const result = CreateEventSchema.safeParse({ ...VALID_EVENT, title: 'AB' });
        expect(result.success).toBe(false);
    });

    it('rejects titles exceeding 120 characters', () => {
        const result = CreateEventSchema.safeParse({ ...VALID_EVENT, title: 'A'.repeat(121) });
        expect(result.success).toBe(false);
    });

    it('rejects an invalid sport value', () => {
        const result = CreateEventSchema.safeParse({ ...VALID_EVENT, sport: 'FOOTBALL' });
        expect(result.success).toBe(false);
    });

    it('rejects an invalid startDate string', () => {
        const result = CreateEventSchema.safeParse({ ...VALID_EVENT, startDate: 'not-a-date' });
        expect(result.success).toBe(false);
    });

    it('rejects EXTERNAL mode without externalRegistrationUrl', () => {
        const result = CreateEventSchema.safeParse({
            ...VALID_EVENT,
            registrationMode: 'EXTERNAL',
            externalRegistrationUrl: undefined,
        });
        expect(result.success).toBe(false);
        if (!result.success) {
            const paths = result.error.issues.map((i) => i.path.join('.'));
            expect(paths).toContain('externalRegistrationUrl');
        }
    });

    it('rejects endDate before startDate', () => {
        const result = CreateEventSchema.safeParse({
            ...VALID_EVENT,
            startDate: '2026-06-15T06:00:00.000Z',
            endDate: '2026-06-14T06:00:00.000Z', // day before start
        });
        expect(result.success).toBe(false);
        if (!result.success) {
            const paths = result.error.issues.map((i) => i.path.join('.'));
            expect(paths).toContain('endDate');
        }
    });

    it('rejects a non-URL value for externalRegistrationUrl', () => {
        const result = CreateEventSchema.safeParse({
            ...VALID_EVENT,
            externalRegistrationUrl: 'not-a-url',
        });
        expect(result.success).toBe(false);
    });

    it('rejects negative capacity', () => {
        const result = CreateEventSchema.safeParse({ ...VALID_EVENT, capacity: -1 });
        expect(result.success).toBe(false);
    });

    it('strips extra/unexpected fields (passthrough is off by default)', () => {
        const result = CreateEventSchema.safeParse({
            ...VALID_EVENT,
            __proto__: { admin: true }, // prototype pollution attempt
            isAdmin: true, // extra field
        });
        // Schema doesn't know isAdmin — Zod strips it (strict mode not enabled, but isAdmin is absent from data)
        if (result.success) {
            expect((result.data as any).isAdmin).toBeUndefined();
        }
    });
});
