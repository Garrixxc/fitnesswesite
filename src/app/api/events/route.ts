import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Sport, type Prisma } from '@/generated/client';
import { revalidatePath } from "next/cache";
import { requireAuth, AuthError, errorResponse } from "@/lib/rbac";
import { CreateEventSchema, generateSlug } from "@/lib/validators/event";
import { rateLimit } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

const SPORT_VALUES = new Set<string>(Object.values(Sport));

/** Today at 00:00:00 */
function todayStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// ─── GET: Public event listing ───────────────────────────────────
// Only PUBLISHED events with no soft-delete
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sport = searchParams.get("sport");
    const city = searchParams.get("city");
    const date = searchParams.get("date");
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");
    const priceFilter = searchParams.get("price");
    const organizer = searchParams.get("organizer");
    const eventType = searchParams.get("eventType");
    const difficulty = searchParams.get("difficulty");
    const raceMood = searchParams.get("raceMood");
    const search = searchParams.get("search") || "";

    const where: Prisma.EventWhereInput = {
      status: "PUBLISHED",
      deletedAt: null,
    };

    if (sport && SPORT_VALUES.has(sport)) {
      where.sport = sport as Sport;
    }
    if (city?.trim()) {
      where.city = { contains: city.trim(), mode: "insensitive" };
    }
    if (organizer?.trim()) {
      where.organizer = { name: { contains: organizer.trim(), mode: "insensitive" } };
    }
    if (search.trim()) {
      const q = search.trim();
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { location: { contains: q, mode: "insensitive" } },
      ];
    }
    if (eventType?.trim()) {
      where.registrationTypes = {
        some: { name: { equals: eventType.trim(), mode: "insensitive" } },
      };
    }
    const diffTrim = difficulty?.trim();
    const moodTrim = raceMood?.trim();
    if (diffTrim && moodTrim) {
      where.AND = [{ tags: { has: diffTrim } }, { tags: { has: moodTrim } }];
    } else if (diffTrim) {
      where.tags = { has: diffTrim };
    } else if (moodTrim) {
      where.tags = { has: moodTrim };
    }

    // Date filtering
    if (date) {
      const d = new Date(date);
      if (!Number.isNaN(d.getTime())) {
        const start = new Date(d);
        start.setHours(0, 0, 0, 0);
        const end = new Date(d);
        end.setHours(23, 59, 59, 999);
        where.startDate = { gte: start, lte: end };
      }
    } else if (dateFrom || dateTo) {
      const startDate: { gte?: Date; lte?: Date } = {};
      if (dateFrom) {
        const from = new Date(dateFrom);
        if (!Number.isNaN(from.getTime())) startDate.gte = from;
      }
      if (dateTo) {
        const to = new Date(dateTo);
        if (!Number.isNaN(to.getTime())) startDate.lte = to;
      }
      if (Object.keys(startDate).length > 0) where.startDate = startDate;
    } else {
      where.startDate = { gte: todayStart() };
    }

    const events = await prisma.event.findMany({
      where,
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        sport: true,
        startDate: true,
        location: true,
        city: true,
        coverImage: true,
        images: true,
        featured: true,
        organizer: {
          select: { name: true, email: true }
        },
        externalRegistrationUrl: true,
        registrationMode: true,
        tags: true,
        registrationTypes: {
          select: { id: true, name: true, price: true, distanceKm: true },
          orderBy: { price: "asc" as const },
        },
      },
      orderBy: { startDate: "asc" },
      take: 100,
    });

    // Client-side price filter
    let filtered = events as any[];
    if (priceFilter === "free") {
      filtered = filtered.filter((e) =>
        e.registrationTypes.every((rt: any) => rt.price === 0)
      );
    } else if (priceFilter === "paid") {
      filtered = filtered.filter((e) =>
        e.registrationTypes.some((rt: any) => rt.price > 0)
      );
    }

    return NextResponse.json({ events: filtered });
  } catch (e: any) {
    logger.error("GET /api/events error:", { err: e });
    return NextResponse.json(
      { error: e?.message ?? "Failed to fetch events" },
      { status: 500 }
    );
  }
}

// ─── POST: Create event (auth required) ──────────────────────────
export async function POST(req: Request) {
  try {
    const user = await requireAuth();

    // Rate limit: 10 creates per minute per user (serverless-safe DB store)
    const rl = await rateLimit(user.id, "create-event", 10, 60);
    if (!rl.ok) {
      return errorResponse(429, "RATE_LIMITED", "Too many requests. Please wait a moment.");
    }

    const body = await req.json();
    const parsed = CreateEventSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(400, "VALIDATION_ERROR", "Invalid event data", parsed.error.flatten());
    }

    const data = parsed.data;
    const slug = generateSlug(data.title);

    // Check slug uniqueness
    const existing = await prisma.event.findUnique({ where: { slug } });
    const finalSlug = existing
      ? `${slug}-${Math.random().toString(36).slice(2, 5)}`
      : slug;

    // Check permissions for external URL
    if (data.registrationMode === 'EXTERNAL' && user.role !== 'ADMIN') {
      return errorResponse(403, "FORBIDDEN", `Only admins can create events with external registration URLs (Current role: ${user.role})`);
    }

    const event = await prisma.event.create({
      data: {
        slug: finalSlug,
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
        registrationMode: data.registrationMode ?? 'INTERNAL',
        externalRegistrationUrl: data.externalRegistrationUrl,
        organizerName: data.organizerName,
        organizerUrl: data.organizerUrl,
        tags: data.tags ?? [],
        capacity: data.capacity ?? null,
        currency: data.currency ?? "INR",
        status: "PUBLISHED", // Auto-publish user-created events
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
      select: { id: true, slug: true, title: true, status: true },
    });

    // Auto-promote user to ORGANIZER role on first event creation
    if (user.role === "USER") {
      await prisma.user.update({
        where: { id: user.id },
        data: { role: "ORGANIZER" },
      });
    }

    revalidatePath("/events");

    return NextResponse.json(
      { ok: true, event },
      {
        status: 201,
        headers: { Location: `/events/${event.slug}` },
      }
    );
  } catch (e: any) {
    if (e instanceof AuthError) {
      return errorResponse(e.status, e.code, e.message);
    }
    logger.error("POST /api/events error:", { err: e });
    return errorResponse(500, "INTERNAL_ERROR", e?.message ?? "Failed to create event");
  }
}
