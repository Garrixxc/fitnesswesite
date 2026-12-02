import { UPI_ID_REGEX } from '@/lib/upi';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Sport, EventStatus } from '@/generated/client';
import { requireAuth, requireAdmin, requirePhoneVerified, AuthError, errorResponse } from '@/lib/rbac';
import { logAdminAction } from '@/lib/audit';
import { logger } from '@/lib/logger';

// Helper function to generate slug from title
function generateSlug(title: string): string {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

// GET - Get single event
export async function GET(req: NextRequest, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const event = await prisma.event.findUnique({
            where: { id: params.id },
            include: {
                registrationTypes: true,
                discountCodes: true,
                _count: { select: { registrations: true } },
            },
        });

        if (!event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 });
        }

        return NextResponse.json(event);
    } catch (error: any) {
        if (error instanceof AuthError) {
            return errorResponse(error.status, error.code, error.message);
        }
        logger.error('GET admin event', { eventId: params.id, err: error });
        return errorResponse(500, 'INTERNAL_ERROR', error.message || 'Failed to fetch event');
    }
}

// PUT - Update event
export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const body = await req.json();
        const {
            title,
            description,
            sport,
            startDate,
            endDate,
            registrationDeadline,
            location,
            city,
            state,
            venue,
            mapUrl,
            coverImage,
            images,
            currency,
            capacity,
            featured,
            status,
            published,
            tags,
            registrationMode,
            externalRegistrationUrl,
            upiId,
            upiPayeeName,
            registrationTypes: registrationTypesBody,
        } = body;

        if (upiId && !UPI_ID_REGEX.test(String(upiId).trim())) {
            return NextResponse.json({ error: 'Invalid UPI ID (expected name@bank)' }, { status: 400 });
        }

        // Check if event exists
        const existingEvent = await prisma.event.findUnique({
            where: { id: params.id },
        });

        if (!existingEvent) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 });
        }

        // Update slug if title changed
        let slug = existingEvent.slug;
        if (title && title !== existingEvent.title) {
            slug = generateSlug(title);
            let slugExists = await prisma.event.findFirst({
                where: { slug, id: { not: params.id } },
            });
            let counter = 1;
            while (slugExists) {
                slug = `${generateSlug(title)}-${counter}`;
                slugExists = await prisma.event.findFirst({
                    where: { slug, id: { not: params.id } },
                });
                counter++;
            }
        }

        const updateData: any = {
            slug,
            title,
            description,
            sport: sport as Sport,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : null,
            registrationDeadline: registrationDeadline ? new Date(registrationDeadline) : null,
            location,
            city,
            state,
            venue,
            mapUrl,
            coverImage,
            images: images || [],
            currency,
            capacity,
            featured,
            status: (status as EventStatus) || (published ? 'PUBLISHED' : 'DRAFT'),
            tags: tags || [],
            registrationMode: registrationMode || 'EXTERNAL',
            externalRegistrationUrl: externalRegistrationUrl || null,
            ...(upiId !== undefined ? { upiId: upiId ? String(upiId).trim() : null } : {}),
            ...(upiPayeeName !== undefined ? { upiPayeeName: upiPayeeName ? String(upiPayeeName).trim().slice(0, 50) : null } : {}),
        };

        const result = await prisma.$transaction(async (tx) => {
            if (Array.isArray(registrationTypesBody)) {
                await tx.registrationTypeOption.deleteMany({ where: { eventId: params.id } });
                updateData.registrationTypes = {
                    create: registrationTypesBody.map((rt: any) => ({
                        name: rt.name,
                        price: typeof rt.price === 'number' ? rt.price : 0,
                        distanceKm: rt.distanceKm ?? null,
                        capacity: rt.capacity ?? null,
                    })),
                };
            }
            return tx.event.update({
                where: { id: params.id },
                data: updateData,
                include: {
                    registrationTypes: true,
                    discountCodes: true,
                }
            });
        });

        // Audit log
        void logAdminAction({
            adminUserId: user.id,
            action: 'event.update',
            entityType: 'Event',
            entityId: params.id,
            before: existingEvent as unknown as Record<string, unknown>,
            after: result as unknown as Record<string, unknown>,
            req,
        });

        return NextResponse.json(result);
    } catch (error: any) {
        if (error instanceof AuthError) {
            return errorResponse(error.status, error.code, error.message);
        }
        logger.error('PUT admin event', { eventId: params.id, err: error });
        return errorResponse(500, 'INTERNAL_ERROR', error.message || 'Failed to update event');
    }
}

// DELETE - Delete event
export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const user = await requireAuth();
        requireAdmin(user);

        // Perform soft delete
        const deletedEvent = await prisma.event.update({
            where: { id: params.id },
            data: {
                deletedAt: new Date(),
                status: 'ARCHIVED',
            },
        });

        // Audit log
        void logAdminAction({
            adminUserId: user.id,
            action: 'event.delete',
            entityType: 'Event',
            entityId: params.id,
            before: { id: params.id, status: deletedEvent.status, title: deletedEvent.title } as unknown as Record<string, unknown>,
            req,
        });

        return NextResponse.json({ message: 'Event soft-deleted successfully' });
    } catch (error: any) {
        if (error instanceof AuthError) {
            return errorResponse(error.status, error.code, error.message);
        }
        logger.error('DELETE admin event', { eventId: params.id, err: error });
        return errorResponse(500, 'INTERNAL_ERROR', error.message || 'Failed to delete event');
    }
}
