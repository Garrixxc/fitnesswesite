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

/** Today at 00:00:00 local */
function todayStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Seed 5 sample events (running, cycling, swimming, triathlon, trek) when DB has 0 events. Do not override existing. */
async function seedSampleEventsIfEmpty() {
  const count = await prisma.event.count();
  if (count > 0) return;
  const base = new Date();
  base.setDate(base.getDate() + 14);
  const samples: { title: string; sport: Sport; city: string; types: { name: string; price: number; distanceKm: number | null }[] }[] = [
    { title: "City Run 5K", sport: Sport.RUN, city: "Mumbai", types: [{ name: "5K", price: 0, distanceKm: 5 }, { name: "10K", price: 499, distanceKm: 10 }] },
    { title: "Coastal Cycling Challenge", sport: Sport.CYCLING, city: "Goa", types: [{ name: "20km", price: 299, distanceKm: 20 }, { name: "50km", price: 599, distanceKm: 50 }] },
    { title: "Open Water Swim", sport: Sport.SWIM, city: "Chennai", types: [{ name: "1km", price: 0, distanceKm: 1 }, { name: "2km", price: 399, distanceKm: 2 }] },
    { title: "Sprint Triathlon", sport: Sport.TRIATHLON, city: "Pune", types: [{ name: "Sprint", price: 1999, distanceKm: 25 }, { name: "Olympic", price: 2999, distanceKm: 51.5 }] },
    { title: "Himalayan Trek", sport: Sport.TREK, city: "Manali", types: [{ name: "Day Trek", price: 1499, distanceKm: 12 }, { name: "Multi-day", price: 4999, distanceKm: null }] },
  ];
  const img1 = "/uploads/placeholder.jpg";
  const img2 = "/placeholder.jpg";
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    const start = new Date(base);
    start.setDate(start.getDate() + i * 7);
    start.setHours(8, 0, 0, 0);
    const slug = `sample-${s.sport.toLowerCase()}-${Date.now()}-${i}`;
    try {
      await prisma.event.create({
        data: {
          title: s.title,
          slug,
          description: `Sample ${s.sport} event. Join us for an unforgettable experience.`,
          sport: s.sport,
          startDate: start,
          location: s.city,
          city: s.city,
          coverImage: img1,
          images: [img2],
          published: true,
          organizerName: "Sample Organizer",
          organizerWebsiteUrl: "https://example.com/register",
          registrationTypes: { create: s.types },
        },
      });
    } catch {
      await prisma.event.create({
        data: {
          title: s.title,
          slug,
          description: `Sample ${s.sport} event. Join us for an unforgettable experience.`,
          sport: s.sport,
          startDate: start,
          location: s.city,
          city: s.city,
          coverImage: img1,
          images: [img2],
          published: true,
          organizerName: "Sample Organizer",
          registrationTypes: { create: s.types },
        },
      });
    }
  }
}

/** GET - Public event listing. Default: startDate >= today. Order: startDate asc.
 *  If organizerWebsiteUrl column is missing, run: npx prisma migrate dev --name add-organizer-website-url && npx prisma generate */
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
    const eventType = searchParams.get("eventType"); // e.g. "5K", "10K"
    const difficulty = searchParams.get("difficulty"); // Beginner | Intermediate | Elite
    const raceMood = searchParams.get("raceMood"); // Chill | Competitive | Scenic | Fast Course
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
    if (eventType?.trim()) {
      where.registrationTypes = { some: { name: { equals: eventType.trim(), mode: "insensitive" } } };
    }
    const diffTrim = difficulty?.trim();
    const moodTrim = raceMood?.trim();
    if (diffTrim && moodTrim) {
      where.AND = [
        { tags: { has: diffTrim } },
        { tags: { has: moodTrim } },
      ];
    } else if (diffTrim) {
      where.tags = { has: diffTrim };
    } else if (moodTrim) {
      where.tags = { has: moodTrim };
    }

    // Date: default startDate >= today 00:00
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

    const eventSelectBase = {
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
      tags: true,
      registrationTypes: {
        select: { id: true, name: true, price: true, distanceKm: true },
        orderBy: { price: "asc" as const },
      },
    };

    let events: any[];
    try {
      events = await prisma.event.findMany({
        where,
        select: { ...eventSelectBase, organizerWebsiteUrl: true },
        orderBy: { startDate: "asc" },
        take: 100,
      });
    } catch (colErr: any) {
      const msg = String(colErr?.message ?? "");
      if (/Unknown column|organizerWebsiteUrl|does not exist|column.*not/i.test(msg)) {
        events = await prisma.event.findMany({
          where,
          select: eventSelectBase,
          orderBy: { startDate: "asc" },
          take: 100,
        });
        events = events.map((e) => ({ ...e, organizerWebsiteUrl: null }));
      } else throw colErr;
    }

    if (events.length === 0) {
      const totalCount = await prisma.event.count();
      if (totalCount === 0) await seedSampleEventsIfEmpty();
      try {
        events = await prisma.event.findMany({
          where,
          select: { ...eventSelectBase, organizerWebsiteUrl: true },
          orderBy: { startDate: "asc" },
          take: 100,
        });
      } catch {
        events = await prisma.event.findMany({
          where,
          select: eventSelectBase,
          orderBy: { startDate: "asc" },
          take: 100,
        });
        events = events.map((e) => ({ ...e, organizerWebsiteUrl: null }));
      }
    }

    const eventsWithUrl = events.map((e) => ({ ...e, organizerWebsiteUrl: e.organizerWebsiteUrl ?? null }));
    let filtered = eventsWithUrl;
    if (priceFilter === "free") {
      filtered = eventsWithUrl.filter((e) => e.registrationTypes.every((rt: { price: number }) => rt.price === 0));
    } else if (priceFilter === "paid") {
      filtered = eventsWithUrl.filter((e) => e.registrationTypes.some((rt: { price: number }) => rt.price > 0));
    }

    return NextResponse.json({ events: filtered });
  } catch (e: any) {
    const msg = e?.message ?? "Failed to fetch events";
    const isColumnError = typeof msg === "string" && (msg.includes("column") || msg.includes("organizerWebsiteUrl"));
    return NextResponse.json(
      {
        error: isColumnError
          ? "Database schema may be out of date. Run: npx prisma migrate deploy"
          : msg,
      },
      { status: 500 }
    );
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
