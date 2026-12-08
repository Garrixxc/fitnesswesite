import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin, requireAuth, errorResponse, AuthError } from '@/lib/rbac';
import { sendEmail, getRegistrationCancelledHtml } from '@/lib/email';

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const { searchParams } = new URL(req.url);
        const eventId = searchParams.get('eventId');
        const status = searchParams.get('status');
        const search = searchParams.get('search');
        const paymentStatus = searchParams.get('paymentStatus');

        const where: any = {};
        if (eventId) where.eventId = eventId;
        if (status) where.status = status;
        if (paymentStatus) where.payment = { status: paymentStatus };
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search, mode: 'insensitive' } },
            ];
        }

        const registrations = await prisma.registration.findMany({
            where,
            include: {
                event: {
                    select: {
                        title: true,
                        slug: true,
                        startDate: true,
                    }
                },
                registrationOption: {
                    select: {
                        name: true,
                    }
                },
                discountCode: { select: { code: true } },
                payment: {
                    select: {
                        amount: true,
                        status: true,
                        paymentMethod: true,
                        upiUtr: true,
                        proofUrl: true,
                        submittedAt: true,
                        verifiedAt: true,
                        failureReason: true,
                    }
                }
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return NextResponse.json(registrations);
    } catch (error: any) {
        if (error instanceof AuthError) {
            return errorResponse(error.status, error.code, error.message);
        }
        return errorResponse(500, 'SERVER_ERROR', error.message);
    }
}

export async function PATCH(req: NextRequest) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const body = await req.json();
        const { id, status } = body;

        if (!id || !status) {
            return errorResponse(400, 'BAD_REQUEST', 'Missing id or status');
        }

        // Fetch current registration to send email if cancelled
        const existing = await prisma.registration.findUnique({
            where: { id },
            include: { event: true }
        });

        if (!existing) {
            return errorResponse(404, 'NOT_FOUND', 'Registration not found');
        }

        if (!['PENDING', 'CONFIRMED', 'CANCELLED', 'WAITLISTED'].includes(status)) {
            return errorResponse(400, 'BAD_REQUEST', 'Invalid status');
        }
        // Manual-UPI players are confirmed only through "Approve" (verify-payment).
        if (status === 'CONFIRMED') {
            const pay = await prisma.payment.findUnique({ where: { registrationId: id }, select: { paymentMethod: true } });
            if (pay?.paymentMethod === 'UPI_MANUAL') {
                return errorResponse(400, 'USE_APPROVE', 'Use "Yes, approve" to confirm this player');
            }
        }

        const updated = await prisma.registration.update({
            where: { id },
            data: { status },
        });

        // Send email if cancelled
        if (status === 'CANCELLED' && existing.status !== 'CANCELLED') {
            try {
                const html = getRegistrationCancelledHtml(existing.event.title, existing.name);
                await sendEmail({
                    to: existing.email,
                    subject: `Registration Cancelled: ${existing.event.title}`,
                    html
                });
            } catch (err) {
                console.error('Failed to send cancellation email:', err);
            }
        }

        return NextResponse.json(updated);
    } catch (error: any) {
        if (error instanceof AuthError) {
            return errorResponse(error.status, error.code, error.message);
        }
        return errorResponse(500, 'SERVER_ERROR', error.message);
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) {
            return errorResponse(400, 'BAD_REQUEST', 'Missing id');
        }

        await prisma.registration.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        if (error instanceof AuthError) {
            return errorResponse(error.status, error.code, error.message);
        }
        return errorResponse(500, 'SERVER_ERROR', error.message);
    }
}
