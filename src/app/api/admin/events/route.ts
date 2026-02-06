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

// GET - List all events (with pagination)
export async function GET(req: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const search = searchParams.get('search') || '';

        const skip = (page - 1) * limit;

        const where: any = {};
        if (search) {
            where.OR = [
                { title: { contains: search, mode: 'insensitive' } },
                { location: { contains: search, mode: 'insensitive' } },
            ];
        }

        const [events, total] = await Promise.all([
            prisma.event.findMany({
                where,
                select: {
                    id: true,
                    slug: true,
                    title: true,
                    sport: true,
                    startDate: true,
                    location: true,
                    city: true,
                    published: true,
                    featured: true,
                    createdAt: true,
                    _count: { select: { registrations: true } },
                    registrationTypes: true,
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.event.count({ where }),
        ]);

        return NextResponse.json({
            events,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error: any) {
        console.error('GET events error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch events' },
            { status: 500 }
        );
    }
}

// POST - Create new event
export async function POST(req: NextRequest) {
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
            registrationTypes,
        } = body;

        // Validate required fields
        if (!title || !description || !sport || !startDate || !location) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Generate unique slug
        let slug = generateSlug(title);
        let slugExists = await prisma.event.findUnique({ where: { slug } });
        let counter = 1;
        while (slugExists) {
            slug = `${generateSlug(title)}-${counter}`;
            slugExists = await prisma.event.findUnique({ where: { slug } });
            counter++;
        }

        const createDataWithUrl = {
            slug,
            title,
            description,
            sport: sport as Sport,
            startDate: new Date(startDate),
            endDate: endDate ? new Date(endDate) : null,
            registrationDeadline: registrationDeadline ? new Date(registrationDeadline) : null,
            location,
            city,
            state,
            venue,
            mapUrl,
            coverImage,
            images: images || [],
            currency: currency || 'INR',
            capacity,
            featured: featured || false,
            published: published !== undefined ? published : true,
            tags: tags || [],
            organizerName,
            organizerEmail,
            organizerPhone,
            organizerWebsiteUrl: organizerWebsiteUrl !== undefined && organizerWebsiteUrl !== null ? String(organizerWebsiteUrl).trim() || null : null,
            registrationTypes: registrationTypes
                ? {
                    create: registrationTypes.map((rt: any) => ({
                        name: rt.name,
                        distanceKm: rt.distanceKm,
                        price: rt.price,
                        capacity: rt.capacity,
                    })),
                }
                : undefined,
        };

        let event: any;
        try {
            event = await prisma.event.create({
                data: createDataWithUrl,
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
        } catch (createErr: any) {
            const msg = String(createErr?.message ?? '');
            if (/Unknown column|organizerWebsiteUrl|does not exist|column.*not/i.test(msg)) {
                const { organizerWebsiteUrl: _u, ...createDataWithoutUrl } = createDataWithUrl;
                event = await prisma.event.create({
                    data: createDataWithoutUrl,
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
                event = { ...event, organizerWebsiteUrl: null };
            } else throw createErr;
        }

        return NextResponse.json(event, { status: 201 });
    } catch (error: any) {
        console.error('POST event error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to create event' },
            { status: 500 }
        );
    }
}
