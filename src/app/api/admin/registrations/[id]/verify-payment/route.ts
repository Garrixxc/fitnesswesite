import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin, AuthError, errorResponse } from '@/lib/rbac';
import { logAdminAction } from '@/lib/audit';
import { logger } from '@/lib/logger';
import { sendEmail, getRegistrationConfirmationHtml, getUpiPaymentRejectedHtml } from '@/lib/email';

export const dynamic = 'force-dynamic';

const BodySchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('approve') }),
  z.object({ action: z.literal('unapprove') }),
  z.object({ action: z.literal('reject'), reason: z.string().trim().min(3, 'Give a short reason').max(300) }),
]);

/**
 * POST /api/admin/registrations/[id]/verify-payment
 * Admin approves or rejects a manually submitted UPI payment.
 *  approve → payment COMPLETED, registration CONFIRMED
 *  reject  → payment FAILED (UTR cleared so the player can resubmit), registration stays PENDING
 *  unapprove → back to waiting: registration PENDING, payment UNDER_REVIEW (card leaves the page)
 * Approving is the ONLY way a manual-UPI player becomes CONFIRMED (shown on the league page).
 */
export async function POST(req: Request, props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  try {
    const admin = await requireAuth();
    requireAdmin(admin);

    const parsed = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return errorResponse(400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid input');
    const body = parsed.data;

    const registration = await prisma.registration.findUnique({
      where: { id },
      include: { payment: true, event: { select: { title: true, slug: true, startDate: true, venue: true, location: true } } },
    });
    if (!registration?.payment) return errorResponse(404, 'NOT_FOUND', 'Registration or payment not found');
    const payment = registration.payment;

    if (body.action === 'unapprove') {
      if (registration.status !== 'CONFIRMED') return errorResponse(409, 'NOT_APPROVED', 'This player is not approved');
      await prisma.$transaction([
        prisma.payment.update({
          where: { id: payment.id },
          data: { status: 'UNDER_REVIEW', verifiedAt: null, verifiedById: null },
        }),
        prisma.registration.update({ where: { id }, data: { status: 'PENDING' } }),
      ]);
    } else if (body.action === 'approve') {
      if (registration.status === 'CONFIRMED') return errorResponse(409, 'ALREADY_VERIFIED', 'Already approved');
      if (registration.status === 'CANCELLED') return errorResponse(409, 'CANCELLED', 'Restore the registration first');
      await prisma.$transaction([
        prisma.payment.update({
          where: { id: payment.id },
          data: { status: 'COMPLETED', verifiedAt: new Date(), verifiedById: admin.id, failureReason: null },
        }),
        prisma.registration.update({ where: { id }, data: { status: 'CONFIRMED' } }),
      ]);
      await sendEmail({
        to: registration.email,
        subject: `You're in! ${registration.event.title}`,
        html: getRegistrationConfirmationHtml(
          registration.event.title,
          registration.name,
          registration.event.startDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
          registration.event.venue || registration.event.location,
        ),
      }).catch((err) => logger.error('confirm email failed', { err }));
    } else {
      if (payment.status === 'COMPLETED') {
        return errorResponse(409, 'ALREADY_VERIFIED', 'Payment is already verified; cancel the registration instead');
      }
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'FAILED', failureReason: body.reason, upiUtr: null, verifiedAt: null, verifiedById: admin.id },
      });
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://athletecult.com';
      await sendEmail({
        to: registration.email,
        subject: `Action needed: payment for ${registration.event.title}`,
        html: getUpiPaymentRejectedHtml(registration.event.title, registration.name, body.reason, `${baseUrl}/events/${registration.event.slug}`),
      }).catch((err) => logger.error('reject email failed', { err }));
    }

    await logAdminAction({
      adminUserId: admin.id,
      action: `payment.upi.${body.action}`,
      entityType: 'Registration',
      entityId: id,
      before: { paymentStatus: payment.status, upiUtr: payment.upiUtr },
      after: body.action === 'approve' ? { paymentStatus: 'COMPLETED' }
        : body.action === 'unapprove' ? { paymentStatus: 'UNDER_REVIEW', status: 'PENDING' }
        : { paymentStatus: 'FAILED', reason: body.reason },
      req,
    });

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    if (error instanceof AuthError) return errorResponse(error.status, error.code, error.message);
    logger.error('verify-payment error', { error });
    return errorResponse(500, 'SERVER_ERROR', 'Something went wrong');
  }
}
