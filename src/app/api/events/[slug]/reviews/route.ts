import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

// ─── GET /api/events/[slug]/reviews ──────────────────────────────────────────
// Public. Returns paginated reviews + summary stats.

export async function GET(
    req: NextRequest,
    { params }: { params: { slug: string } },
) {
    const event = await prisma.event.findUnique({
        where: { slug: params.slug },
        select: { id: true, rating: true, reviewCount: true },
    });
    if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 });

    const page     = parseInt(req.nextUrl.searchParams.get('page') ?? '1');
    const pageSize = 10;

    const [reviews, total] = await Promise.all([
        prisma.eventReview.findMany({
            where:   { eventId: event.id },
            orderBy: { createdAt: 'desc' },
            skip:    (page - 1) * pageSize,
            take:    pageSize,
            select: {
                id:        true,
                rating:    true,
                comment:   true,
                createdAt: true,
                user: {
                    select: {
                        id:    true,
                        name:  true,
                        image: true,
                        preferences: { select: { displayName: true } },
                    },
                },
            },
        }),
        prisma.eventReview.count({ where: { eventId: event.id } }),
    ]);

    // Star breakdown (how many 1★ 2★ … 5★)
    const breakdown = await prisma.eventReview.groupBy({
        by:    ['rating'],
        where: { eventId: event.id },
        _count: { rating: true },
    });
    const stars: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    breakdown.forEach(b => { stars[b.rating] = b._count.rating; });

    return NextResponse.json({
        reviews,
        total,
        page,
        pageSize,
        pageCount: Math.ceil(total / pageSize),
        averageRating: event.rating,
        stars,
    });
}

// ─── POST /api/events/[slug]/reviews ─────────────────────────────────────────
// Authenticated. One review per user. Event must have started.

export async function POST(
    req: NextRequest,
    { params }: { params: { slug: string } },
) {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Sign in to leave a review' }, { status: 401 });

    const event = await prisma.event.findUnique({
        where:  { slug: params.slug },
        select: { id: true, title: true, startDate: true, status: true },
    });
    if (!event || event.status !== 'PUBLISHED') {
        return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Only allow reviews after the event has started
    if (new Date(event.startDate) > new Date()) {
        return NextResponse.json(
            { error: 'Reviews can only be submitted after the event has taken place' },
            { status: 400 },
        );
    }

    // User must have a confirmed registration
    const registration = await prisma.registration.findFirst({
        where: { eventId: event.id, userId: user.id, status: 'CONFIRMED' },
        select: { id: true },
    });
    if (!registration) {
        return NextResponse.json(
            { error: 'Only confirmed participants can review this event' },
            { status: 403 },
        );
    }

    // Duplicate check (unique constraint will also catch this, but give a nicer message)
    const existing = await prisma.eventReview.findUnique({
        where: { userId_eventId: { userId: user.id, eventId: event.id } },
        select: { id: true },
    });
    if (existing) {
        return NextResponse.json(
            { error: 'You have already reviewed this event' },
            { status: 409 },
        );
    }

    const body = await req.json();
    const rating  = parseInt(body.rating);
    const comment = typeof body.comment === 'string' ? body.comment.trim() : null;

    if (!rating || rating < 1 || rating > 5) {
        return NextResponse.json({ error: 'Rating must be 1–5' }, { status: 400 });
    }

    // Create review then recalculate aggregate on the event
    await prisma.eventReview.create({
        data: { eventId: event.id, userId: user.id, rating, comment: comment || null },
    });

    await recalculateRating(event.id);

    return NextResponse.json({ success: true }, { status: 201 });
}

// ─── DELETE /api/events/[slug]/reviews?reviewId=xxx ──────────────────────────
// User can delete their own review. Admin can delete any.

export async function DELETE(
    req: NextRequest,
    { params }: { params: { slug: string } },
) {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const reviewId = req.nextUrl.searchParams.get('reviewId');
    if (!reviewId) return NextResponse.json({ error: 'reviewId required' }, { status: 400 });

    const review = await prisma.eventReview.findUnique({
        where:  { id: reviewId },
        select: { id: true, userId: true, eventId: true },
    });
    if (!review) return NextResponse.json({ error: 'Review not found' }, { status: 404 });

    const isOwner = review.userId === user.id;
    const isAdmin = user.role === 'ADMIN';
    if (!isOwner && !isAdmin) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.eventReview.delete({ where: { id: reviewId } });
    await recalculateRating(review.eventId);

    return NextResponse.json({ success: true });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function recalculateRating(eventId: string) {
    const agg = await prisma.eventReview.aggregate({
        where:  { eventId },
        _avg:   { rating: true },
        _count: { rating: true },
    });
    await prisma.event.update({
        where: { id: eventId },
        data: {
            rating:      agg._avg.rating ?? 0,
            reviewCount: agg._count.rating,
        },
    });
}
