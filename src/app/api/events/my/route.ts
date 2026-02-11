import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError, errorResponse } from "@/lib/rbac";

export const dynamic = "force-dynamic";

// GET /api/events/my — user's own events (including drafts, excluding soft-deleted)
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth();

        const { searchParams } = new URL(req.url);
        const status = searchParams.get("status"); // optional filter: DRAFT | PUBLISHED | ARCHIVED

        const where: any = {
            organizerId: user.id,
            deletedAt: null,
        };

        if (status && ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(status)) {
            where.status = status;
        }

        const events = await prisma.event.findMany({
            where,
            select: {
                id: true,
                slug: true,
                title: true,
                sport: true,
                status: true,
                startDate: true,
                city: true,
                location: true,
                coverImage: true,
                images: true,
                externalRegistrationUrl: true,
                registrationMode: true,
                createdAt: true,
                updatedAt: true,
                registrationTypes: {
                    select: { id: true, name: true, price: true, distanceKm: true },
                    orderBy: { price: "asc" as const },
                },
                _count: { select: { registrations: true } },
            },
            orderBy: { updatedAt: "desc" },
            take: 100,
        });

        return NextResponse.json({ events });
    } catch (e: any) {
        if (e instanceof AuthError) {
            return errorResponse(e.status, e.code, e.message);
        }
        console.error("GET /api/events/my error:", e);
        return errorResponse(500, "INTERNAL_ERROR", "Failed to fetch your events");
    }
}
