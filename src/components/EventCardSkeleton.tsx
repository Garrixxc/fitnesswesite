'use client';

export function EventCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-charcoal/10 bg-white">
      <div className="relative aspect-[16/9] skeleton-light" />

      <div className="space-y-4 p-5">
        <div className="h-6 w-3/4 skeleton-light rounded-lg" />

        <div className="space-y-2">
          <div className="h-4 w-full skeleton-light rounded" />
          <div className="h-4 w-5/6 skeleton-light rounded" />
        </div>

        <div className="space-y-2">
          <div className="h-4 w-1/2 skeleton-light rounded" />
          <div className="h-4 w-2/3 skeleton-light rounded" />
        </div>

        <div className="flex items-center justify-between border-t border-charcoal/10 pt-4">
          <div className="space-y-2">
            <div className="h-3 w-20 skeleton-light rounded" />
            <div className="h-6 w-24 skeleton-light rounded" />
          </div>
          <div className="h-10 w-24 skeleton-light rounded-lg" />
        </div>
      </div>
    </div>
  );
}
