import { EventCardSkeleton } from '@/components/EventCardSkeleton';

export default function Loading() {
    return (
        <main className="min-h-screen bg-[#020617] text-white">
            {/* Hero skeleton */}
            <section className="relative overflow-hidden">
                <div className="mx-auto max-w-7xl px-6 py-20 md:py-28">
                    <div className="text-center space-y-6">
                        <div className="mx-auto h-8 w-64 skeleton rounded-full" />
                        <div className="mx-auto h-16 w-full max-w-3xl skeleton rounded-2xl" />
                        <div className="mx-auto h-6 w-full max-w-2xl skeleton rounded-lg" />
                        <div className="flex justify-center gap-4 mt-10">
                            <div className="h-12 w-40 skeleton rounded-xl" />
                            <div className="h-12 w-32 skeleton rounded-xl" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories skeleton */}
            <section className="border-t border-white/10 bg-white/5">
                <div className="mx-auto max-w-7xl px-6 py-16">
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="h-32 skeleton rounded-2xl" />
                        ))}
                    </div>
                </div>
            </section>

            {/* Events skeleton */}
            <section className="mx-auto max-w-7xl px-6 py-16">
                <div className="mb-8">
                    <div className="h-8 w-48 skeleton rounded-lg" />
                    <div className="mt-2 h-4 w-64 skeleton rounded" />
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <EventCardSkeleton key={i} />
                    ))}
                </div>
            </section>
        </main>
    );
}
