import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Sport, type Prisma } from "@prisma/client";
import { requireAuth, requireAdmin, AuthError, errorResponse } from "@/lib/rbac";

export const dynamic = "force-dynamic";

// GET /api/admin/events — all events with pagination (ADMIN only)
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const { searchParams } = new URL(req.url);
        const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
        const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20")));
        const search = searchParams.get("search") || "";
        const status = searchParams.get("status"); // DRAFT | PUBLISHED | ARCHIVED
        const showDeleted = searchParams.get("showDeleted") === "true";

        const skip = (page - 1) * limit;

        const where: Prisma.EventWhereInput = {};

        if (!showDeleted) {
            where.deletedAt = null;
        }

        if (status && ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(status)) {
            where.status = status as any;
        }

        if (search) {
            where.OR = [
                { title: { contains: search, mode: "insensitive" } },
                { location: { contains: search, mode: "insensitive" } },
                { organizerName: { contains: search, mode: "insensitive" } },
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
                    status: true,
                    startDate: true,
                    location: true,
                    city: true,
                    featured: true,
                    createdAt: true,
                    deletedAt: true,
                    organizerId: true,
                    organizerName: true,
                    organizer: { select: { name: true, email: true } },
                    _count: { select: { registrations: true } },
                    registrationTypes: {
                        select: { id: true, name: true, price: true },
                    },
                },
                orderBy: { createdAt: "desc" },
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
    } catch (e: any) {
        if (e instanceof AuthError) {
            return errorResponse(e.status, e.code, e.message);
        }
        console.error("GET /api/admin/events error:", e);
        return errorResponse(500, "INTERNAL_ERROR", "Failed to fetch events");
    }
}

// POST /api/admin/events — admin create event (same as public but admin-only with extra fields)
export async function POST(req: NextRequest) {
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
            tags,
            organizerName,
            organizerEmail,
            organizerPhone,
            organizerWebsiteUrl,
            registrationTypes,
        } = body;

        if (!title || !description || !sport || !startDate || !location) {
            return errorResponse(400, "MISSING_FIELDS", "Missing required fields");
        }

        // Generate unique slug
        function generateSlug(t: string): string {
            return t
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)/g, "");
        }

        let slug = generateSlug(title);
        let existing = await prisma.event.findUnique({ where: { slug } });
        let counter = 1;
        while (existing) {
            slug = `${generateSlug(title)}-${counter}`;
            existing = await prisma.event.findUnique({ where: { slug } });
            counter++;
        }

        const event = await prisma.event.create({
            data: {
                slug,
                title,
                description,
                sport: sport as Sport,
                startDate: new Date(startDate),
                endDate: endDate ? new Date(endDate) : null,
                registrationDeadline: registrationDeadline ? new Date(registrationDeadline) : null,
                location,
                city: city ?? null,
                state: state ?? null,
                venue: venue ?? null,
                mapUrl: mapUrl ?? null,
                coverImage: coverImage ?? null,
                images: images || [],
                currency: currency || "INR",
                capacity: capacity ?? null,
                featured: featured || false,
                status: status || "PUBLISHED",
                tags: tags || [],
                organizerName: organizerName ?? null,
                organizerEmail: organizerEmail ?? null,
                organizerPhone: organizerPhone ?? null,
                organizerWebsiteUrl: organizerWebsiteUrl
                    ? String(organizerWebsiteUrl).trim() || null
                    : null,
                organizerId: user.id,
                registrationTypes: registrationTypes
                    ? {
                        create: registrationTypes.map((rt: any) => ({
                            name: rt.name,
                            distanceKm: rt.distanceKm ?? null,
                            price: rt.price ?? 0,
                            capacity: rt.capacity ?? null,
                        })),
                    }
                    : undefined,
            },
            select: {
                id: true,
                slug: true,
                title: true,
                status: true,
            },
        });

        return NextResponse.json(event, { status: 201 });
    } catch (e: any) {
        if (e instanceof AuthError) {
            return errorResponse(e.status, e.code, e.message);
        }
        console.error("POST /api/admin/events error:", e);
        return errorResponse(500, "INTERNAL_ERROR", e?.message ?? "Failed to create event");
    }
}
