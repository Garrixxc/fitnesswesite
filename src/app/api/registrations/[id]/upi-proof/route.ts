import { NextResponse } from 'next/server';
import { z } from 'zod';
import { Prisma } from '@/generated/client';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, errorResponse } from '@/lib/rbac';
import { rateLimit } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';
import { normalizeUtr } from '@/lib/upi';

export const dynamic = 'force-dynamic';

const ProofSchema = z.object({
  utr: z.string().min(1, 'Enter the UTR / transaction ID'),
  proofUrl: z.string({ error: 'Attach your payment screenshot' })
    .url('Attach your payment screenshot')
    .startsWith('https://', 'Attach your payment screenshot'),
});

/**
 * POST /api/registrations/[id]/upi-proof
 * Player submits the UPI transaction reference (UTR) after paying. Moves payment to UNDER_REVIEW.
 */
export async function POST(req: Request, props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  try {
    const user = await requireAuth();

    const rl = await rateLimit(user.id, 'upi-proof', 10, 3600);
    if (!rl.ok) return errorResponse(429, 'RATE_LIMITED', 'Too many attempts. Please try again later.');

    const parsed = ProofSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return errorResponse(400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid input');

    const utr = normalizeUtr(parsed.data.utr);
    if (!utr) return errorResponse(400, 'INVALID_UTR', 'UTR should be the 12-digit number shown in your UPI app');

    const registration = await prisma.registration.findUnique({ where: { id }, include: { payment: true } });
    if (!registration || (registration.userId !== user.id && registration.email !== user.email)) {
      return errorResponse(404, 'NOT_FOUND', 'Registration not found');
    }
    const payment = registration.payment;
    if (!payment || payment.paymentMethod !== 'UPI_MANUAL') {
      return errorResponse(400, 'NOT_SUPPORTED', 'This registration does not use UPI payment');
    }
    if (payment.status === 'COMPLETED') return errorResponse(409, 'ALREADY_PAID', 'Payment already verified');
    if (payment.status === 'UNDER_REVIEW') return errorResponse(409, 'UNDER_REVIEW', 'Payment already submitted for verification');

    try {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'UNDER_REVIEW',
          upiUtr: utr,
          proofUrl: parsed.data.proofUrl,
          submittedAt: new Date(),
          failureReason: null,
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        return errorResponse(409, 'UTR_USED', 'This UTR has already been submitted. Please check the number.');
      }
      throw e;
    }

    logger.info('UPI proof submitted', { registrationId: id });
    return NextResponse.json({ status: 'UNDER_REVIEW' });
  } catch (error: any) {
    if (error instanceof AuthError) return errorResponse(error.status, error.code, error.message);
    logger.error('UPI proof error', { error });
    return errorResponse(500, 'SERVER_ERROR', 'Something went wrong. Please try again.');
  }
}
