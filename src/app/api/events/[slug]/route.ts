// app/api/events/[slug]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  requireAuth,
  requireEventAccess,
  AuthError,
  errorResponse,
} from "@/lib/rbac";
import { UpdateEventSchema } from "@/lib/validators/event";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const EVENT_SELECT = {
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
  tags: true,
  capacity: true,
  currency: true,
  featured: true,
  status: true,
  organizer: {
    select: {
      name: true,
      email: true,
      image: true,
    }
  },
  registrationMode: true,
  externalRegistrationUrl: true,
  createdAt: true,
  updatedAt: true,
  registrationTypes: {
    select: {
      id: true,
      name: true,
      price: true,
      distanceKm: true,
      capacity: true,
    },
    orderBy: [{ distanceKm: 'asc' }, { price: 'asc' }] as any,
  },
} as any;

// GET /api/events/[slug] — public single event
export async function GET(_: Request, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const event = await prisma.event.findUnique({
    where: { slug: params.slug },
    select: EVENT_SELECT,
  }) as any;

  if (!event || event.deletedAt !== undefined) {
    return errorResponse(404, "NOT_FOUND", "Event not found");
  }

  return NextResponse.json(event);
}

// PATCH /api/events/[slug] — update (owner or admin)
export async function PATCH(req: Request, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  try {
    const user = await requireAuth();

    const rl = await rateLimit(user.id, "update-event", 30);
    if (!rl.ok) {
      return errorResponse(429, "RATE_LIMITED", "Too many requests");
    }

    const existing = await prisma.event.findUnique({
      where: { slug: params.slug },
      select: { id: true, organizerId: true, deletedAt: true },
    });

    if (!existing || existing.deletedAt) {
      return errorResponse(404, "NOT_FOUND", "Event not found");
    }

    requireEventAccess(user, existing);

    const body = await req.json();
    const parsed = UpdateEventSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Invalid input",
        parsed.error.flatten()
      );
    }

    const { registrationTypes, ...otherData } = parsed.data;
    const data: any = { ...otherData, updatedById: user.id };

    if (data.startDate) data.startDate = new Date(data.startDate);
    if (data.endDate !== undefined)
      data.endDate = data.endDate ? new Date(data.endDate) : null;
    if (data.registrationDeadline !== undefined)
      data.registrationDeadline = data.registrationDeadline
        ? new Date(data.registrationDeadline)
        : null;

    // Handle registration types update surgically
    if (registrationTypes) {
      data.registrationTypes = {
        deleteMany: {
          id: {
            notIn: registrationTypes
              .map((rt) => rt.id)
              .filter((id): id is string => !!id),
          },
        },
        upsert: registrationTypes.map((rt) => ({
          where: { id: rt.id || "new-id" },
          create: {
            name: rt.name || "",
            distanceKm: rt.distanceKm,
            price: rt.price || 0,
            capacity: rt.capacity,
          },
          update: {
            name: rt.name,
            distanceKm: rt.distanceKm,
            price: rt.price,
            capacity: rt.capacity,
          },
        })),
      };
    }

    const updated = await prisma.event.update({
      where: { slug: params.slug },
      data,
      select: EVENT_SELECT,
    });

    return NextResponse.json(updated);
  } catch (e: any) {
    if (e instanceof AuthError) {
      return errorResponse(e.status, e.code, e.message);
    }
    console.error("PATCH /api/events/[slug] error:", e);
    return errorResponse(500, "INTERNAL_ERROR", "Failed to update event");
  }
}

// DELETE /api/events/[slug] — soft delete (owner or admin)
export async function DELETE(req: Request, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  try {
    const user = await requireAuth();

    const existing = await prisma.event.findUnique({
      where: { slug: params.slug },
      select: { id: true, organizerId: true, deletedAt: true, title: true },
    });

    if (!existing || existing.deletedAt) {
      return errorResponse(404, "NOT_FOUND", "Event not found");
    }

    requireEventAccess(user, existing);

    await prisma.event.update({
      where: { id: existing.id },
      data: {
        deletedAt: new Date(),
        status: "ARCHIVED",
        updatedById: user.id,
      },
    });

    // Log admin overrides
    if (user.role === "ADMIN" && existing.organizerId !== user.id) {
      console.log(
        `[ADMIN_OVERRIDE] User ${user.id} (${user.email}) soft-deleted event "${existing.title}" (${existing.id}) owned by ${existing.organizerId}`
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    if (e instanceof AuthError) {
      return errorResponse(e.status, e.code, e.message);
    }
    console.error("DELETE /api/events/[slug] error:", e);
    return errorResponse(500, "INTERNAL_ERROR", "Failed to delete event");
  }
}
