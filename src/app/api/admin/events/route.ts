import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Sport } from '@/generated/client';
import { type Prisma } from '@/generated/client';
import { requireAuth, requireAdmin, requirePhoneVerified, AuthError, errorResponse } from "@/lib/rbac";
import { CreateEventSchema, generateSlug } from "@/lib/validators/event";
import { z } from "zod";
import { logAdminAction } from "@/lib/audit";
import { logger } from "@/lib/logger";

// Admin can additionally set `featured` and `status` fields
const AdminCreateEventSchema = CreateEventSchema.extend({
    featured: z.boolean().optional().default(false),
    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional().default("PUBLISHED"),
});

type AdminCreateEventInput = z.infer<typeof AdminCreateEventSchema>;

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
                { organizer: { name: { contains: search, mode: "insensitive" } } },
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
                    source: true,
                    organizer: { select: { name: true, email: true } },
                    _count: { select: { registrations: true } },
                    registrationMode: true,
                    externalRegistrationUrl: true,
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

// POST /api/admin/events — admin create event (admin-only with extra fields)
export async function POST(req: NextRequest) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const body = await req.json();
        const parsed = AdminCreateEventSchema.safeParse(body);

        if (!parsed.success) {
            return errorResponse(400, "VALIDATION_ERROR", "Invalid event data", parsed.error.flatten());
        }

        const data: AdminCreateEventInput = parsed.data;

        // Generate unique slug (with counter to ensure uniqueness)
        let slug = generateSlug(data.title);
        let existing = await prisma.event.findUnique({ where: { slug } });
        let counter = 1;
        while (existing) {
            slug = `${generateSlug(data.title)}-${counter}`;
            existing = await prisma.event.findUnique({ where: { slug } });
            counter++;
        }

        const event = await prisma.event.create({
            data: {
                slug,
                title: data.title,
                description: data.description,
                sport: data.sport as Sport,
                startDate: new Date(data.startDate),
                endDate: data.endDate ? new Date(data.endDate) : null,
                registrationDeadline: data.registrationDeadline
                    ? new Date(data.registrationDeadline)
                    : null,
                location: data.location,
                city: data.city ?? null,
                state: data.state ?? null,
                venue: data.venue ?? null,
                mapUrl: data.mapUrl ?? null,
                coverImage: data.coverImage ?? null,
                images: data.images ?? [],
                currency: data.currency ?? "INR",
                capacity: data.capacity ?? null,
                featured: data.featured ?? false,
                status: data.status ?? "PUBLISHED",
                tags: data.tags ?? [],
                registrationMode: data.registrationMode ?? "EXTERNAL",
                externalRegistrationUrl: data.externalRegistrationUrl ?? null,
                organizerId: user.id,
                registrationTypes: data.registrationTypes?.length
                    ? {
                        create: data.registrationTypes.map((rt) => ({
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

        // Audit log
        void logAdminAction({
            adminUserId: user.id,
            action: 'event.create',
            entityType: 'Event',
            entityId: event.id,
            after: event as unknown as Record<string, unknown>,
            req,
        });

        return NextResponse.json(event, { status: 201 });
    } catch (e: any) {
        if (e instanceof AuthError) {
            return errorResponse(e.status, e.code, e.message);
        }
        logger.error("POST /api/admin/events", { err: e });
        return errorResponse(500, "INTERNAL_ERROR", e?.message ?? "Failed to create event");
    }
}
