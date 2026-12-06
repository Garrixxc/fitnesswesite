import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, errorResponse } from '@/lib/rbac';
import { rateLimit } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';
import { evaluateDiscount } from '@/lib/discount';

export const dynamic = 'force-dynamic';

const Body = z.object({ code: z.string().trim().min(1, 'Enter a coupon code').max(40) });

/**
 * POST /api/events/[slug]/coupon
 * Previews a coupon for the signed-in player. The registration route re-checks it on save.
 */
export async function POST(req: Request, props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  try {
    const user = await requireAuth();

    const rl = await rateLimit(user.id, 'coupon-check', 30, 3600);
    if (!rl.ok) return errorResponse(429, 'RATE_LIMITED', 'Too many attempts. Please try again later.');

    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return errorResponse(400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid input');

    const event = await prisma.event.findUnique({
      where: { slug },
      select: { id: true, status: true, deletedAt: true, registrationTypes: { orderBy: { price: 'asc' }, take: 1, select: { price: true } } },
    });
    if (!event || event.deletedAt || (event.status !== 'PUBLISHED' && user.role !== 'ADMIN')) {
      return errorResponse(404, 'NOT_FOUND', 'Event not found');
    }
    const price = event.registrationTypes[0]?.price ?? 0;

    const existing = await prisma.registration.findUnique({
      where: { email_eventId: { email: user.email, eventId: event.id } },
      select: { id: true },
    });

    const result = await evaluateDiscount(prisma, {
      code: parsed.data.code, eventId: event.id, amount: price, userId: user.id, excludeRegistrationId: existing?.id,
    });
    if (!result.ok) return errorResponse(400, 'INVALID_COUPON', result.error);

    return NextResponse.json({
      code: result.code,
      description: result.description,
      discountAmount: result.discountAmount,
      finalAmount: result.finalAmount,
    });
  } catch (error: any) {
    if (error instanceof AuthError) return errorResponse(error.status, error.code, error.message);
    logger.error('Coupon check error', { error });
    return errorResponse(500, 'SERVER_ERROR', 'Something went wrong. Please try again.');
  }
}
