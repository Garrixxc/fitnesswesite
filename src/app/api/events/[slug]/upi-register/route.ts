import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, errorResponse } from '@/lib/rbac';
import { rateLimit } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';
import { CricketRegistrationSchema } from '@/lib/cricket';
import { buildUpiLink, generateReferenceCode } from '@/lib/upi';
import { evaluateDiscount } from '@/lib/discount';

export const dynamic = 'force-dynamic';

const BasicRegistrationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(10).max(16),
  age: z.coerce.number().int().min(5).max(100).optional(),
  emergencyContact: z.string().trim().max(120).optional(),
  photoUrl: z.string().url().optional(),
  answers: z.record(z.string(), z.unknown()).optional(),
});

/**
 * POST /api/events/[slug]/upi-register
 * Creates (or updates, while unpaid) a pending registration for an event that collects
 * payment via manual UPI. Returns the UPI link + reference code the player pays with.
 */
export async function POST(req: Request, props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  try {
    const user = await requireAuth();

    const rl = await rateLimit(user.id, 'upi-register', 20, 3600);
    if (!rl.ok) return errorResponse(429, 'RATE_LIMITED', 'Too many attempts. Please try again later.');

    const event = await prisma.event.findUnique({
      where: { slug },
      include: { registrationTypes: { orderBy: { price: 'asc' } } },
    });
    if (!event || event.deletedAt) return errorResponse(404, 'NOT_FOUND', 'Event not found');
    if (event.status !== 'PUBLISHED' && user.role !== 'ADMIN') {
      return errorResponse(404, 'NOT_FOUND', 'Event not found');
    }
    if (event.registrationMode !== 'INTERNAL' || !event.upiId) {
      return errorResponse(400, 'NOT_SUPPORTED', 'This event does not accept UPI registrations');
    }

    const now = new Date();
    const deadline = event.registrationDeadline ?? event.startDate;
    if (deadline < now) return errorResponse(400, 'REGISTRATION_CLOSED', 'Registrations are closed');

    const body = await req.json().catch(() => ({}));
    const schema = event.sport === 'CRICKET' ? CricketRegistrationSchema : BasicRegistrationSchema;
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return errorResponse(400, 'VALIDATION_ERROR', first?.message || 'Invalid input');
    }
    const data = parsed.data;

    const option =
      event.registrationTypes.find((t) => t.id === body.registrationTypeId) ?? event.registrationTypes[0];
    if (!option) return errorResponse(400, 'NO_CATEGORY', 'Registration fee has not been set up yet');

    const existing = await prisma.registration.findUnique({
      where: { email_eventId: { email: user.email, eventId: event.id } },
      include: { payment: true },
    });

    if (existing && existing.status === 'CONFIRMED') {
      return errorResponse(409, 'ALREADY_REGISTERED', 'You are already registered for this event');
    }
    if (existing?.payment?.status === 'UNDER_REVIEW') {
      return errorResponse(409, 'UNDER_REVIEW', 'Your payment is being verified. We will confirm shortly.');
    }

    // Capacity: count everyone who hasn't been cancelled, excluding this user's own row.
    if (event.capacity) {
      const taken = await prisma.registration.count({
        where: { eventId: event.id, status: { not: 'CANCELLED' }, ...(existing ? { id: { not: existing.id } } : {}) },
      });
      if (taken >= event.capacity) return errorResponse(409, 'FULL', 'Sorry, all slots are filled');
    }

    // Coupon: re-checked here so the price can't be changed from the browser.
    const couponCode = typeof body.couponCode === 'string' ? body.couponCode.trim() : '';
    let discountCodeId: string | null = null;
    let discountAmount = 0;
    if (couponCode) {
      const coupon = await evaluateDiscount(prisma, {
        code: couponCode, eventId: event.id, amount: option.price, userId: user.id, excludeRegistrationId: existing?.id,
      });
      if (!coupon.ok) return errorResponse(400, 'INVALID_COUPON', coupon.error);
      discountCodeId = coupon.discountCodeId;
      discountAmount = coupon.discountAmount;
    }
    const amount = option.price - discountAmount;
    const free = amount <= 0;

    const regData = {
      userId: user.id,
      name: data.name,
      phone: data.phone,
      age: data.age ?? null,
      emergencyContact: ('emergencyContact' in data ? data.emergencyContact : undefined) ?? null,
      photoUrl: data.photoUrl ?? null,
      formAnswers: (data.answers ?? {}) as object,
      registrationTypeId: option.id,
      discountCodeId,
      discountAmount,
      status: 'PENDING' as const,
    };

    const registration = existing
      ? await prisma.registration.update({
          where: { id: existing.id },
          data: { ...regData, referenceCode: existing.referenceCode ?? generateReferenceCode() },
        })
      : await prisma.registration.create({
          data: { ...regData, eventId: event.id, email: user.email, referenceCode: generateReferenceCode() },
        });

    // A 100% coupon needs no payment, but the organiser still approves the spot.
    const freeFields = free ? { status: 'UNDER_REVIEW' as const, submittedAt: new Date(), failureReason: null } : {};
    await prisma.payment.upsert({
      where: { registrationId: registration.id },
      create: { registrationId: registration.id, amount, currency: event.currency, status: 'PENDING', paymentMethod: 'UPI_MANUAL', ...freeFields },
      update: { amount, paymentMethod: 'UPI_MANUAL', ...freeFields },
    });

    logger.info('UPI registration saved', { registrationId: registration.id, eventId: event.id });

    return NextResponse.json({
      registrationId: registration.id,
      referenceCode: registration.referenceCode,
      amount,
      free,
      discountAmount,
      couponCode: discountCodeId ? couponCode.toUpperCase() : null,
      upiId: event.upiId,
      payeeName: event.upiPayeeName,
      upiLink: buildUpiLink({
        upiId: event.upiId,
        payeeName: event.upiPayeeName,
        amount,
        note: `${registration.referenceCode} ${event.title}`,
      }),
    });
  } catch (error: any) {
    if (error instanceof AuthError) return errorResponse(error.status, error.code, error.message);
    logger.error('UPI register error', { error });
    return errorResponse(500, 'SERVER_ERROR', 'Something went wrong. Please try again.');
  }
}
