import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
    requireAuth,
    requireEventAccess,
    AuthError,
    errorResponse,
} from "@/lib/rbac";
import { validatePublishable } from "@/lib/validators/event";

export const dynamic = "force-dynamic";

// PATCH /api/events/[slug]/publish — transition event to PUBLISHED
export async function PATCH(_: Request, props: { params: Promise<{ slug: string }> }) {
    const params = await props.params;
    try {
        const user = await requireAuth();

        const event = await prisma.event.findUnique({
            where: { slug: params.slug },
            select: {
                id: true,
                organizerId: true,
                deletedAt: true,
                status: true,
                title: true,
                sport: true,
                location: true,
                startDate: true,
                description: true,
            },
        });

        if (!event || event.deletedAt) {
            return errorResponse(404, "NOT_FOUND", "Event not found");
        }

        requireEventAccess(user, event);

        if (event.status === "PUBLISHED") {
            return errorResponse(400, "ALREADY_PUBLISHED", "Event is already published");
        }

        // Validate required fields before publishing
        const missing = validatePublishable(event as unknown as Record<string, unknown>);
        if (missing.length > 0) {
            return errorResponse(
                400,
                "MISSING_FIELDS",
                `Cannot publish: missing required fields: ${missing.join(", ")}`,
                { missingFields: missing }
            );
        }

        const updated = await prisma.event.update({
            where: { id: event.id },
            data: { status: "PUBLISHED", updatedById: user.id },
            select: { id: true, slug: true, status: true },
        });

        return NextResponse.json(updated);
    } catch (e: any) {
        if (e instanceof AuthError) {
            return errorResponse(e.status, e.code, e.message);
        }
        console.error("PATCH /api/events/[slug]/publish error:", e);
        return errorResponse(500, "INTERNAL_ERROR", "Failed to publish event");
    }
}
