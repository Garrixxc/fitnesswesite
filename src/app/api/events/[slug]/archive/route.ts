import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
    requireAuth,
    requireEventAccess,
    AuthError,
    errorResponse,
} from "@/lib/rbac";

export const dynamic = "force-dynamic";

// PATCH /api/events/[slug]/archive — transition event to ARCHIVED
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
            },
        });

        if (!event || event.deletedAt) {
            return errorResponse(404, "NOT_FOUND", "Event not found");
        }

        requireEventAccess(user, event);

        if (event.status === "ARCHIVED") {
            return errorResponse(400, "ALREADY_ARCHIVED", "Event is already archived");
        }

        const updated = await prisma.event.update({
            where: { id: event.id },
            data: { status: "ARCHIVED", updatedById: user.id },
            select: { id: true, slug: true, status: true },
        });

        return NextResponse.json(updated);
    } catch (e: any) {
        if (e instanceof AuthError) {
            return errorResponse(e.status, e.code, e.message);
        }
        console.error("PATCH /api/events/[slug]/archive error:", e);
        return errorResponse(500, "INTERNAL_ERROR", "Failed to archive event");
    }
}
