import { EventCardSkeleton } from '@/components/EventCardSkeleton';

export default function EventsLoading() {
    return (
        <main className="min-h-screen bg-[#020617] text-white">
            <div className="mx-auto max-w-7xl px-6 py-16">
                {/* Header skeleton */}
                <div className="mb-8">
                    <div className="h-10 w-64 skeleton rounded-lg" />
                    <div className="mt-4 h-4 w-96 skeleton rounded" />
                </div>

                {/* Filters skeleton */}
                <div className="mb-8 flex gap-4">
                    <div className="h-10 w-32 skeleton rounded-xl" />
                    <div className="h-10 w-32 skeleton rounded-xl" />
                    <div className="h-10 w-32 skeleton rounded-xl" />
                </div>

                {/* Events grid skeleton */}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 9 }).map((_, i) => (
                        <EventCardSkeleton key={i} />
                    ))}
                </div>
            </div>
        </main>
    );
}
