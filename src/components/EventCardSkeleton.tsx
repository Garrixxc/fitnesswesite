'use client';

export function EventCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0B1120]">
            {/* Image skeleton */}
            <div className="relative aspect-[16/9] skeleton" />

            {/* Content skeleton */}
            <div className="p-5 space-y-4">
                {/* Title */}
                <div className="h-6 w-3/4 skeleton rounded-lg" />

                {/* Description */}
                <div className="space-y-2">
                    <div className="h-4 w-full skeleton rounded" />
                    <div className="h-4 w-5/6 skeleton rounded" />
                </div>

                {/* Meta info */}
                <div className="space-y-2">
                    <div className="h-4 w-1/2 skeleton rounded" />
                    <div className="h-4 w-2/3 skeleton rounded" />
                </div>

                {/* Price & CTA */}
                <div className="flex items-center justify-between border-t border-white/10 pt-4">
                    <div className="space-y-2">
                        <div className="h-3 w-20 skeleton rounded" />
                        <div className="h-6 w-24 skeleton rounded" />
                    </div>
                    <div className="h-10 w-24 skeleton rounded-lg" />
                </div>
            </div>
        </div>
    );
}
