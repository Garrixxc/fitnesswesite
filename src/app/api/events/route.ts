import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import slugify from "slugify";
import { revalidatePath } from "next/cache";
import { Sport, type Prisma } from "@prisma/client";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

const SPORT_VALUES = new Set<string>(Object.values(Sport));

function toInt(v: string | null | undefined) {
  if (!v) return null;
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? n : null;
}

function parseISOOrFail(s?: string | null, name = "date") {
  if (!s) throw new Error(`${name} required`);
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) throw new Error(`Invalid ${name}`);
  return d;
}

export const dynamic = "force-dynamic";

/** GET - Public event listing for calendar/list (filters: sport, city, date, dateFrom, dateTo, price, organizer) */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sport = searchParams.get("sport");
    const city = searchParams.get("city");
    const date = searchParams.get("date"); // YYYY-MM-DD single day
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");
    const priceFilter = searchParams.get("price"); // free | paid
    const organizer = searchParams.get("organizer");
    const search = searchParams.get("search") || "";

    const where: Prisma.EventWhereInput = { published: true };

    if (sport && SPORT_VALUES.has(sport)) {
      where.sport = sport as Sport;
    }
    if (city?.trim()) {
      where.city = { contains: city.trim(), mode: "insensitive" };
    }
    if (organizer?.trim()) {
      where.organizerName = { contains: organizer.trim(), mode: "insensitive" };
    }
    if (search.trim()) {
      const q = search.trim();
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { location: { contains: q, mode: "insensitive" } },
      ];
    }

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
        organizerName: true,
        organizerWebsiteUrl: true,
        registrationTypes: {
          select: { id: true, name: true, price: true, distanceKm: true },
          orderBy: { price: "asc" },
        },
      },
      orderBy: [{ featured: "desc" }, { startDate: "asc" }],
      take: 100,
    });

    let filtered = events;
    if (priceFilter === "free") {
      filtered = events.filter((e) => e.registrationTypes.every((rt) => rt.price === 0));
    } else if (priceFilter === "paid") {
      filtered = events.filter((e) => e.registrationTypes.some((rt) => rt.price > 0));
    }

    return NextResponse.json({ events: filtered });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to fetch events" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();

    const title = String(form.get("title") ?? "").trim();
    const sport = (String(form.get("sport") ?? "RUN").toUpperCase()) as
      | "RUN" | "CYCLING" | "SWIM" | "TRIATHLON" | "TREK" | "OTHER";
    const location = String(form.get("location") ?? "").trim();
    const description = String(form.get("description") ?? "").trim();
    const currency = (String(form.get("currency") ?? "INR").trim() || "INR").toUpperCase();

    if (title.length < 3) return NextResponse.json({ error: "Title too short" }, { status: 400 });
    if (description.length < 5) return NextResponse.json({ error: "Description too short" }, { status: 400 });

    const startDate = parseISOOrFail(String(form.get("startDate")), "start date");
    const endDateStr = String(form.get("endDate") ?? "").trim();
    const endDate = endDateStr ? parseISOOrFail(endDateStr, "end date") : null;

    const distanceKm = form.get("distanceKm") ? Number(String(form.get("distanceKm"))) : null;
    const price = toInt(String(form.get("price"))) ?? 0;   // rupees
    const capacity = toInt(String(form.get("capacity")));

    // single file (optional)
    let coverImage: string | null = null;
    const file = form.get("coverFile");
    if (file instanceof File) {
      if (!ALLOWED.has(file.type)) {
        return NextResponse.json({ error: "File must be JPG/PNG/WEBP/PDF" }, { status: 400 });
      }
      if (file.size > MAX_BYTES) {
        return NextResponse.json({ error: "File too large (max 2MB)" }, { status: 400 });
      }
      const buf = Buffer.from(await file.arrayBuffer());
      const safe = file.name.replace(/\s+/g, "_").replace(/[^\w.\-]/g, "");
      const fname = `${Date.now()}-${safe}`;
      const fs = await import("fs/promises");
      await fs.mkdir("public/uploads", { recursive: true });
      await fs.writeFile(`public/uploads/${fname}`, buf);
      coverImage = `/uploads/${fname}`;
    }

    const slug =
      `${slugify(title, { lower: true, strict: true })}-${Math.random().toString(36).slice(2, 6)}`;

    const created = await prisma.event.create({
      data: {
        title,
        slug,
        sport,
        startDate,
        endDate,
        location,
        description,
        currency, // stays "INR"
        capacity,
        coverImage,
        organizerId: undefined, // optional
      },
      select: { slug: true },
    });


    revalidatePath("/events");
    const loc = `/events/${created.slug}`;
    return new NextResponse(JSON.stringify({ ok: true, slug: created.slug }), {
      status: 201,
      headers: { "Content-Type": "application/json", Location: loc },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to create event" }, { status: 400 });
  }
}
