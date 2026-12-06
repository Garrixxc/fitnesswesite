// Coupon / discount-code evaluation shared by the UPI registration flow and its coupon check.
// Codes are managed in Admin → Discount codes.

import type { PrismaClient } from '@/generated/client';

export type DiscountResult =
  | { ok: true; discountCodeId: string; code: string; description: string | null; discountAmount: number; finalAmount: number }
  | { ok: false; error: string };

type Db = Pick<PrismaClient, 'discountCode' | 'registration'>;

export function normalizeCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function computeDiscount(
  d: { type: 'PERCENTAGE' | 'FIXED_AMOUNT'; value: number; maxDiscount: number | null },
  amount: number,
): number {
  let off = d.type === 'PERCENTAGE' ? (amount * d.value) / 100 : d.value;
  if (d.type === 'PERCENTAGE' && d.maxDiscount != null) off = Math.min(off, d.maxDiscount);
  // Whole rupees: UPI amounts with paise are easy to mistype.
  return Math.max(0, Math.min(amount, Math.round(off)));
}

/**
 * Checks a code against an event and amount. Usage limits count live registrations that
 * carry the code (not cancelled), so a player re-saving their own registration never
 * counts against themselves.
 */
export async function evaluateDiscount(
  db: Db,
  opts: { code: string; eventId: string; amount: number; userId: string; excludeRegistrationId?: string | null; now?: Date },
): Promise<DiscountResult> {
  const code = normalizeCode(opts.code);
  if (!code) return { ok: false, error: 'Enter a coupon code' };

  const discount = await db.discountCode.findUnique({
    where: { code },
    include: { applicableEvents: { select: { id: true } } },
  });
  if (!discount || !discount.active) return { ok: false, error: 'This coupon code is not valid' };

  const now = opts.now ?? new Date();
  if (now < discount.validFrom) return { ok: false, error: 'This coupon code is not active yet' };
  if (now > discount.validUntil) return { ok: false, error: 'This coupon code has expired' };

  if (!discount.applicableToAllEvents && !discount.applicableEvents.some((e) => e.id === opts.eventId)) {
    return { ok: false, error: 'This coupon code is not valid for this event' };
  }
  if (discount.minAmount != null && opts.amount < discount.minAmount) {
    return { ok: false, error: `This coupon needs a minimum amount of ₹${discount.minAmount}` };
  }

  const others = opts.excludeRegistrationId ? { id: { not: opts.excludeRegistrationId } } : {};
  if (discount.usageLimit != null) {
    const used = await db.registration.count({
      where: { discountCodeId: discount.id, status: { not: 'CANCELLED' }, ...others },
    });
    if (used >= discount.usageLimit) return { ok: false, error: 'This coupon code has been fully used' };
  }
  if (discount.perUserLimit != null) {
    const mine = await db.registration.count({
      where: { discountCodeId: discount.id, userId: opts.userId, status: { not: 'CANCELLED' }, ...others },
    });
    if (mine >= discount.perUserLimit) return { ok: false, error: 'You have already used this coupon code' };
  }

  const discountAmount = computeDiscount(discount, opts.amount);
  return {
    ok: true,
    discountCodeId: discount.id,
    code: discount.code,
    description: discount.description,
    discountAmount,
    finalAmount: opts.amount - discountAmount,
  };
}
