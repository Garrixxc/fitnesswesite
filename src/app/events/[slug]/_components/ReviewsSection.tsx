'use client';

import { useState } from 'react';
import { Star, Trash2, ChevronDown } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Review {
    id:        string;
    rating:    number;
    comment:   string | null;
    createdAt: string;
    user: {
        id:    string;
        name:  string | null;
        image: string | null;
        preferences: { displayName: string | null } | null;
    };
}

interface ReviewsSectionProps {
    eventSlug:     string;
    initialReviews: Review[];
    totalCount:    number;
    averageRating: number | null;
    stars:         Record<number, number>;
    canReview:     boolean;   // has CONFIRMED reg + event is past
    isLoggedIn:    boolean;
    currentUserId: string | null;
    userReview:    Review | null;  // existing review by current user
}

// ─── Star display (read-only) ─────────────────────────────────────────────────

function StarDisplay({ rating, size = 16 }: { rating: number; size?: number }) {
    return (
        <span className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map(i => (
                <Star
                    key={i}
                    size={size}
                    className={i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-none text-charcoal/20'}
                />
            ))}
        </span>
    );
}

// ─── Star selector (interactive) ──────────────────────────────────────────────

function StarSelector({ value, onChange }: { value: number; onChange: (v: number) => void }) {
    const [hovered, setHovered] = useState(0);
    const active = hovered || value;

    return (
        <span className="flex items-center gap-1" role="group" aria-label="Select star rating">
            {[1, 2, 3, 4, 5].map(i => (
                <button
                    key={i}
                    type="button"
                    onClick={() => onChange(i)}
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(0)}
                    aria-label={`${i} star${i > 1 ? 's' : ''}`}
                    className="transition-transform hover:scale-110 focus:outline-none"
                >
                    <Star
                        size={28}
                        className={i <= active ? 'fill-amber-400 text-amber-400' : 'fill-none text-charcoal/25'}
                    />
                </button>
            ))}
        </span>
    );
}

// ─── User avatar ──────────────────────────────────────────────────────────────

function Avatar({ name, image, size = 36 }: { name: string; image: string | null; size?: number }) {
    const initials = name
        .split(' ')
        .map(w => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    if (image) {
        return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
                src={image}
                alt={name}
                width={size}
                height={size}
                className="rounded-full object-cover"
                style={{ width: size, height: size }}
            />
        );
    }
    return (
        <div
            className="flex shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary"
            style={{ width: size, height: size, fontSize: size * 0.35 }}
        >
            {initials || '?'}
        </div>
    );
}

// ─── Single review card ───────────────────────────────────────────────────────

function ReviewCard({
    review,
    isOwn,
    onDelete,
}: {
    review:   Review;
    isOwn:    boolean;
    onDelete: (id: string) => void;
}) {
    const displayName =
        review.user.preferences?.displayName || review.user.name || 'Anonymous';
    const date = new Date(review.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
    });

    return (
        <div className="flex gap-3 py-4">
            <Avatar name={displayName} image={review.user.image} />
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-charcoal">{displayName}</span>
                        {isOwn && (
                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                                You
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-xs text-charcoal/50">{date}</span>
                        {isOwn && (
                            <button
                                onClick={() => onDelete(review.id)}
                                className="rounded p-1 text-charcoal/40 transition-colors hover:bg-red-50 hover:text-red-500"
                                aria-label="Delete your review"
                            >
                                <Trash2 size={14} />
                            </button>
                        )}
                    </div>
                </div>
                <StarDisplay rating={review.rating} size={13} />
                {review.comment && (
                    <p className="mt-1.5 text-sm leading-relaxed text-charcoal/75">
                        {review.comment}
                    </p>
                )}
            </div>
        </div>
    );
}

// ─── Rating summary bar ───────────────────────────────────────────────────────

function RatingSummary({
    average,
    total,
    stars,
}: {
    average: number;
    total:   number;
    stars:   Record<number, number>;
}) {
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
            {/* Big number */}
            <div className="flex flex-col items-center">
                <span className="text-5xl font-bold text-charcoal">{average.toFixed(1)}</span>
                <StarDisplay rating={average} size={16} />
                <span className="mt-1 text-xs text-charcoal/50">
                    {total} {total === 1 ? 'review' : 'reviews'}
                </span>
            </div>

            {/* Bar breakdown */}
            <div className="flex flex-1 flex-col gap-1">
                {[5, 4, 3, 2, 1].map(star => {
                    const count = stars[star] ?? 0;
                    const pct   = total > 0 ? (count / total) * 100 : 0;
                    return (
                        <div key={star} className="flex items-center gap-2 text-xs text-charcoal/60">
                            <span className="w-3 text-right">{star}</span>
                            <Star size={10} className="shrink-0 fill-amber-400 text-amber-400" />
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-charcoal/10">
                                <div
                                    className="h-full rounded-full bg-amber-400 transition-all duration-500"
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                            <span className="w-4 text-right">{count}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ─── Main component ───────────────────────────────────────────────────────────

const STAR_LABELS: Record<number, string> = {
    1: 'Poor',
    2: 'Fair',
    3: 'Good',
    4: 'Very good',
    5: 'Excellent',
};

export function ReviewsSection({
    eventSlug,
    initialReviews,
    totalCount,
    averageRating,
    stars,
    canReview,
    isLoggedIn,
    currentUserId,
    userReview: initialUserReview,
}: ReviewsSectionProps) {
    const [reviews, setReviews]       = useState<Review[]>(initialReviews);
    const [total, setTotal]           = useState(totalCount);
    const [average, setAverage]       = useState(averageRating ?? 0);
    const [starCounts, setStarCounts] = useState(stars);
    const [userReview, setUserReview] = useState<Review | null>(initialUserReview);

    const [showForm, setShowForm]   = useState(false);
    const [selectedRating, setRating] = useState(0);
    const [comment, setComment]     = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError]         = useState<string | null>(null);

    const [page, setPage]           = useState(1);
    const [loadingMore, setLoadingMore] = useState(false);
    const hasMore                   = reviews.length < total;

    // ── Submit review ──────────────────────────────────────────────────────────

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedRating) { setError('Please select a star rating'); return; }
        setSubmitting(true);
        setError(null);

        try {
            const res = await fetch(`/api/events/${eventSlug}/reviews`, {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify({ rating: selectedRating, comment }),
            });
            const data = await res.json();
            if (!res.ok) { setError(data.error ?? 'Something went wrong'); return; }

            // Refetch first page to get the new review with user info
            await refetchPage1();
            setShowForm(false);
            setRating(0);
            setComment('');
        } finally {
            setSubmitting(false);
        }
    }

    // ── Delete review ──────────────────────────────────────────────────────────

    async function handleDelete(reviewId: string) {
        if (!confirm('Delete your review?')) return;

        const res = await fetch(
            `/api/events/${eventSlug}/reviews?reviewId=${reviewId}`,
            { method: 'DELETE' },
        );
        if (!res.ok) return;

        setReviews(prev => prev.filter(r => r.id !== reviewId));
        setTotal(t => t - 1);
        setUserReview(null);
        // Recalculate local average
        await refetchPage1();
    }

    // ── Load more / refetch ────────────────────────────────────────────────────

    async function refetchPage1() {
        const res  = await fetch(`/api/events/${eventSlug}/reviews?page=1`);
        const data = await res.json();
        setReviews(data.reviews);
        setTotal(data.total);
        setAverage(data.averageRating ?? 0);
        setStarCounts(data.stars);
        setPage(1);
        // Update the current user's review reference
        const mine = (data.reviews as Review[]).find(r => r.user.id === currentUserId);
        setUserReview(mine ?? null);
    }

    async function loadMore() {
        setLoadingMore(true);
        const nextPage = page + 1;
        const res      = await fetch(`/api/events/${eventSlug}/reviews?page=${nextPage}`);
        const data     = await res.json();
        setReviews(prev => [...prev, ...data.reviews]);
        setPage(nextPage);
        setLoadingMore(false);
    }

    // ── Render ─────────────────────────────────────────────────────────────────

    return (
        <section className="mt-12">
            <h2 className="text-xl font-bold text-charcoal">
                Reviews
                {total > 0 && (
                    <span className="ml-2 text-base font-normal text-charcoal/50">({total})</span>
                )}
            </h2>

            {/* Rating summary */}
            {total > 0 && (
                <div className="mt-6 rounded-3xl border border-charcoal/10 bg-light-grey/50 p-6">
                    <RatingSummary average={average} total={total} stars={starCounts} />
                </div>
            )}

            {/* Write a review / login prompt */}
            {!userReview && (
                <div className="mt-6">
                    {canReview ? (
                        <>
                            {!showForm ? (
                                <button
                                    onClick={() => setShowForm(true)}
                                    className="rounded-2xl border border-charcoal/15 bg-white px-5 py-3 text-sm font-semibold text-charcoal shadow-sm transition-all hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                                >
                                    Write a Review
                                </button>
                            ) : (
                                <form
                                    onSubmit={handleSubmit}
                                    className="rounded-3xl border border-charcoal/10 bg-light-grey/50 p-6"
                                >
                                    <h3 className="mb-4 text-base font-semibold text-charcoal">
                                        Your Review
                                    </h3>

                                    <div className="flex flex-col gap-1">
                                        <StarSelector value={selectedRating} onChange={setRating} />
                                        {selectedRating > 0 && (
                                            <span className="text-sm font-medium text-charcoal/60">
                                                {STAR_LABELS[selectedRating]}
                                            </span>
                                        )}
                                    </div>

                                    <textarea
                                        value={comment}
                                        onChange={e => setComment(e.target.value)}
                                        placeholder="Share what you loved, what could be better, or any tips for future participants... (optional)"
                                        rows={3}
                                        maxLength={1000}
                                        className="mt-4 w-full resize-none rounded-2xl border border-charcoal/15 bg-white px-4 py-3 text-sm text-charcoal placeholder:text-charcoal/35 focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/10"
                                    />
                                    <div className="mt-1 text-right text-xs text-charcoal/35">
                                        {comment.length}/1000
                                    </div>

                                    {error && (
                                        <p className="mt-2 text-sm font-medium text-red-600">{error}</p>
                                    )}

                                    <div className="mt-4 flex items-center gap-3">
                                        <button
                                            type="submit"
                                            disabled={submitting || !selectedRating}
                                            className="rounded-2xl bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {submitting ? 'Submitting…' : 'Submit Review'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => { setShowForm(false); setError(null); setRating(0); setComment(''); }}
                                            className="text-sm text-charcoal/50 hover:text-charcoal"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}
                        </>
                    ) : (
                        <div className="rounded-2xl border border-charcoal/10 bg-light-grey/30 px-5 py-4 text-sm text-charcoal/60">
                            {!isLoggedIn
                                ? <>
                                    <a href="/signin" className="font-semibold text-primary hover:underline">Sign in</a>
                                    {' '}to leave a review. Only confirmed participants can review events.
                                  </>
                                : 'Reviews are open to confirmed participants after the event takes place.'
                            }
                        </div>
                    )}
                </div>
            )}

            {/* Reviews list */}
            {reviews.length > 0 ? (
                <div className="mt-6 divide-y divide-charcoal/8">
                    {reviews.map(review => (
                        <ReviewCard
                            key={review.id}
                            review={review}
                            isOwn={review.user.id === currentUserId}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            ) : (
                <p className="mt-6 text-sm text-charcoal/50">
                    No reviews yet. Be the first to share your experience!
                </p>
            )}

            {/* Load more */}
            {hasMore && (
                <button
                    onClick={loadMore}
                    disabled={loadingMore}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-charcoal/15 py-3 text-sm font-medium text-charcoal/60 transition-all hover:border-charcoal/30 hover:text-charcoal disabled:opacity-50"
                >
                    <ChevronDown size={16} />
                    {loadingMore ? 'Loading…' : `Load more (${total - reviews.length} remaining)`}
                </button>
            )}
        </section>
    );
}
