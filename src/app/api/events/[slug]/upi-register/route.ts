import { NextResponse } from 'next/server';
import { z } from 'zod';
import { Prisma } from '@/generated/client';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, errorResponse } from '@/lib/rbac';
import { rateLimit } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';
import { CricketRegistrationSchema } from '@/lib/cricket';
import { generateReferenceCode, normalizeUtr } from '@/lib/upi';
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

const ProofSchema = z.object({
  proofUrl: z.string().url('Attach your payment screenshot').startsWith('https://', 'Attach your payment screenshot').optional(),
  utr: z.string().trim().max(40).optional(),
  expectedAmount: z.coerce.number().optional(),
});

/**
 * POST /api/events/[slug]/upi-register
 * One-shot registration for manual-UPI events: player details + payment screenshot together.
 * Nothing is stored until the whole submission is valid. The result is a PENDING registration
 * with its payment UNDER_REVIEW; only an admin approval (verify-payment) confirms the player.
 * A player whose payment was rejected can submit again.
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
    const proof = ProofSchema.safeParse(body);
    if (!proof.success) return errorResponse(400, 'VALIDATION_ERROR', proof.error.issues[0]?.message || 'Invalid input');
    let utr: string | null = null;
    if (proof.data.utr) {
      utr = normalizeUtr(proof.data.utr);
      if (!utr) return errorResponse(400, 'INVALID_UTR', 'UTR should be the 12-digit number from your UPI app (or leave it empty)');
    }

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
      return errorResponse(409, 'UNDER_REVIEW', 'Your registration is already submitted and waiting for approval.');
    }
    if (existing?.payment?.status === 'COMPLETED') {
      return errorResponse(409, 'ALREADY_REGISTERED', 'Your payment is already verified');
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
    const amount = Math.max(0, option.price - discountAmount);
    const free = amount <= 0;
    if (proof.data.expectedAmount != null && proof.data.expectedAmount !== amount) {
      return errorResponse(409, 'AMOUNT_CHANGED', `The fee is now ₹${amount}. Please check the amount you paid and submit again.`);
    }
    if (!free && !proof.data.proofUrl) {
      return errorResponse(400, 'PROOF_REQUIRED', 'Attach the screenshot of your UPI payment');
    }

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

    const paymentData = {
      amount,
      currency: event.currency,
      paymentMethod: 'UPI_MANUAL',
      status: 'UNDER_REVIEW' as const,
      upiUtr: free ? null : utr,
      proofUrl: free ? null : proof.data.proofUrl!,
      submittedAt: new Date(),
      failureReason: null,
      verifiedAt: null,
      verifiedById: null,
    };

    let registration;
    try {
      registration = await prisma.$transaction(async (tx) => {
        const reg = existing
          ? await tx.registration.update({
              where: { id: existing.id },
              data: { ...regData, referenceCode: existing.referenceCode ?? generateReferenceCode() },
            })
          : await tx.registration.create({
              data: { ...regData, eventId: event.id, email: user.email, referenceCode: generateReferenceCode() },
            });
        await tx.payment.upsert({
          where: { registrationId: reg.id },
          create: { registrationId: reg.id, ...paymentData },
          update: paymentData,
        });
        return reg;
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        return errorResponse(409, 'UTR_USED', 'This UTR has already been used. Please check the number, or leave it empty.');
      }
      throw e;
    }

    logger.info('UPI registration submitted', { registrationId: registration.id, eventId: event.id, free });

    return NextResponse.json({
      registrationId: registration.id,
      referenceCode: registration.referenceCode,
      amount,
      free,
      discountAmount,
      couponCode: discountCodeId ? couponCode.toUpperCase() : null,
      status: 'UNDER_REVIEW',
    });
  } catch (error: any) {
    if (error instanceof AuthError) return errorResponse(error.status, error.code, error.message);
    logger.error('UPI register error', { error });
    return errorResponse(500, 'SERVER_ERROR', 'Something went wrong. Please try again.');
  }
}
