import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { Sport } from '@prisma/client';

// Helper function to generate slug from title
function generateSlug(title: string): string {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

// GET - Get single event
export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        let event: any;
        try {
            event = await prisma.event.findUnique({
                where: { id: params.id },
                select: {
                    id: true,
                    slug: true,
                    title: true,
                    description: true,
                    sport: true,
                    startDate: true,
                    endDate: true,
                    registrationDeadline: true,
                    location: true,
                    city: true,
                    state: true,
                    venue: true,
                    mapUrl: true,
                    coverImage: true,
                    images: true,
                    currency: true,
                    capacity: true,
                    featured: true,
                    published: true,
                    tags: true,
                    organizerName: true,
                    organizerEmail: true,
                    organizerPhone: true,
                    organizerWebsiteUrl: true,
                    registrationTypes: true,
                    discountCodes: true,
                    _count: { select: { registrations: true } },
                },
            });
        } catch (colErr: any) {
            const msg = String(colErr?.message ?? '');
            if (/Unknown column|organizerWebsiteUrl|does not exist|column.*not/i.test(msg)) {
                event = await prisma.event.findUnique({
                    where: { id: params.id },
                    select: {
                        id: true,
                        slug: true,
                        title: true,
                        description: true,
                        sport: true,
                        startDate: true,
                        endDate: true,
                        registrationDeadline: true,
                        location: true,
                        city: true,
                        state: true,
                        venue: true,
                        mapUrl: true,
                        coverImage: true,
                        images: true,
                        currency: true,
                        capacity: true,
                        featured: true,
                        published: true,
                        tags: true,
                        organizerName: true,
                        organizerEmail: true,
                        organizerPhone: true,
                        registrationTypes: true,
                        discountCodes: true,
                        _count: { select: { registrations: true } },
                    },
                });
                if (event) event = { ...event, organizerWebsiteUrl: null };
            } else throw colErr;
        }

        if (!event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 });
        }

        return NextResponse.json(event);
    } catch (error: any) {
        console.error('GET event error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch event' },
            { status: 500 }
        );
    }
}

// PUT - Update event
export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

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
            published,
            tags,
            organizerName,
            organizerEmail,
            organizerPhone,
            organizerWebsiteUrl,
            registrationTypes: registrationTypesBody,
        } = body;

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

        const updateDataWithUrl: Record<string, unknown> = {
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
            published,
            tags: tags || [],
            organizerName,
            organizerEmail,
            organizerPhone,
            organizerWebsiteUrl: organizerWebsiteUrl !== undefined && organizerWebsiteUrl !== null ? String(organizerWebsiteUrl).trim() || null : undefined,
        };

        const updateDataWithoutUrl = { ...updateDataWithUrl };
        delete updateDataWithoutUrl.organizerWebsiteUrl;

        const doUpdate = (data: Record<string, unknown>) => {
            if (Array.isArray(registrationTypesBody)) {
                return prisma.$transaction([
                    prisma.registrationTypeOption.deleteMany({ where: { eventId: params.id } }),
                    prisma.event.update({
                        where: { id: params.id },
                        data: {
                            ...data,
                            registrationTypes: {
                                create: registrationTypesBody.map((rt: { name: string; price?: number; distanceKm?: number | null; capacity?: number | null }) => ({
                                    name: rt.name,
                                    price: typeof rt.price === 'number' ? rt.price : 0,
                                    distanceKm: rt.distanceKm ?? null,
                                    capacity: rt.capacity ?? null,
                                })),
                            },
                        },
                    }),
                ]);
            }
            return prisma.event.update({
                where: { id: params.id },
                data,
            });
        };

        try {
            await doUpdate(updateDataWithUrl);
        } catch (err: any) {
            const msg = String(err?.message ?? '');
            if (/Unknown column|organizerWebsiteUrl|does not exist|column.*not/i.test(msg)) {
                await doUpdate(updateDataWithoutUrl);
            } else throw err;
        }

        let event: any;
        try {
            event = await prisma.event.findUnique({
                where: { id: params.id },
                select: {
                    id: true,
                    slug: true,
                    title: true,
                    description: true,
                    sport: true,
                    startDate: true,
                    endDate: true,
                    registrationDeadline: true,
                    location: true,
                    city: true,
                    state: true,
                    venue: true,
                    mapUrl: true,
                    coverImage: true,
                    images: true,
                    currency: true,
                    capacity: true,
                    featured: true,
                    published: true,
                    tags: true,
                    organizerName: true,
                    organizerEmail: true,
                    organizerPhone: true,
                    organizerWebsiteUrl: true,
                    registrationTypes: true,
                },
            });
        } catch {
            event = await prisma.event.findUnique({
                where: { id: params.id },
                select: {
                    id: true,
                    slug: true,
                    title: true,
                    description: true,
                    sport: true,
                    startDate: true,
                    endDate: true,
                    registrationDeadline: true,
                    location: true,
                    city: true,
                    state: true,
                    venue: true,
                    mapUrl: true,
                    coverImage: true,
                    images: true,
                    currency: true,
                    capacity: true,
                    featured: true,
                    published: true,
                    tags: true,
                    organizerName: true,
                    organizerEmail: true,
                    organizerPhone: true,
                    registrationTypes: true,
                },
            });
            if (event) event = { ...event, organizerWebsiteUrl: null };
        }
        return NextResponse.json(event);
    } catch (error: any) {
        console.error('PUT event error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to update event' },
            { status: 500 }
        );
    }
}

// DELETE - Delete event
export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Delete event (cascade will handle related records)
        await prisma.event.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ message: 'Event deleted successfully' });
    } catch (error: any) {
        console.error('DELETE event error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to delete event' },
            { status: 500 }
        );
    }
}
