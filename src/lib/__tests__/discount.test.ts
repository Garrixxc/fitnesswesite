import { describe, it, expect } from 'vitest';
import { computeDiscount, evaluateDiscount, normalizeCode } from '../discount';

const base = {
  id: 'd1', code: 'NPL100', description: null, type: 'FIXED_AMOUNT' as 'PERCENTAGE' | 'FIXED_AMOUNT', value: 100,
  applicableToAllEvents: true, applicableEvents: [] as { id: string }[], minAmount: null as number | null, maxDiscount: null as number | null,
  usageLimit: null as number | null, usageCount: 0, perUserLimit: null as number | null,
  validFrom: new Date('2026-01-01'), validUntil: new Date('2027-02-01'), active: true,
};

function fakeDb(code: Partial<typeof base> | null, counts: { total?: number; mine?: number } = {}) {
  return {
    discountCode: { findUnique: async () => (code ? { ...base, ...code } : null) },
    registration: {
      count: async ({ where }: any) => (where.userId ? counts.mine ?? 0 : counts.total ?? 0),
    },
  } as any;
}

const opts = { code: ' npl100 ', eventId: 'e1', amount: 500, userId: 'u1', now: new Date('2026-12-06') };

describe('computeDiscount', () => {
  it('handles fixed, percentage, caps and never goes below zero', () => {
    expect(computeDiscount({ type: 'FIXED_AMOUNT', value: 100, maxDiscount: null }, 500)).toBe(100);
    expect(computeDiscount({ type: 'PERCENTAGE', value: 20, maxDiscount: null }, 500)).toBe(100);
    expect(computeDiscount({ type: 'PERCENTAGE', value: 50, maxDiscount: 150 }, 500)).toBe(150);
    expect(computeDiscount({ type: 'FIXED_AMOUNT', value: 900, maxDiscount: null }, 500)).toBe(500);
    expect(computeDiscount({ type: 'PERCENTAGE', value: 33, maxDiscount: null }, 500)).toBe(165);
  });
  it('normalizes codes', () => expect(normalizeCode('  npl-50 ')).toBe('NPL-50'));
});

describe('evaluateDiscount', () => {
  it('applies a valid code', async () => {
    const r = await evaluateDiscount(fakeDb({}), opts);
    expect(r).toMatchObject({ ok: true, code: 'NPL100', discountAmount: 100, finalAmount: 400 });
  });
  it('rejects unknown, inactive and expired codes', async () => {
    expect((await evaluateDiscount(fakeDb(null), opts)).ok).toBe(false);
    expect((await evaluateDiscount(fakeDb({ active: false }), opts)).ok).toBe(false);
    expect((await evaluateDiscount(fakeDb({ validUntil: new Date('2026-12-01') }), opts)).ok).toBe(false);
    expect((await evaluateDiscount(fakeDb({ validFrom: new Date('2026-12-10') }), opts)).ok).toBe(false);
  });
  it('respects event restriction and minimum amount', async () => {
    expect((await evaluateDiscount(fakeDb({ applicableToAllEvents: false, applicableEvents: [{ id: 'other' }] }), opts)).ok).toBe(false);
    expect((await evaluateDiscount(fakeDb({ applicableToAllEvents: false, applicableEvents: [{ id: 'e1' }] }), opts)).ok).toBe(true);
    expect((await evaluateDiscount(fakeDb({ minAmount: 1000 }), opts)).ok).toBe(false);
  });
  it('enforces usage and per-player limits', async () => {
    expect((await evaluateDiscount(fakeDb({ usageLimit: 5 }, { total: 5 }), opts)).ok).toBe(false);
    expect((await evaluateDiscount(fakeDb({ usageLimit: 5 }, { total: 4 }), opts)).ok).toBe(true);
    expect((await evaluateDiscount(fakeDb({ perUserLimit: 1 }, { mine: 1 }), opts)).ok).toBe(false);
  });
  it('allows a full-fee coupon', async () => {
    const r = await evaluateDiscount(fakeDb({ type: 'PERCENTAGE', value: 100 }), opts);
    expect(r).toMatchObject({ ok: true, discountAmount: 500, finalAmount: 0 });
  });
});
