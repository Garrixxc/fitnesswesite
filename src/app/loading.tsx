import { EventCardSkeleton } from '@/components/EventCardSkeleton';

export default function Loading() {
  return (
    <main className="min-h-screen bg-white text-charcoal">
      <section className="relative overflow-hidden border-b border-charcoal/10 bg-light-grey">
        <div className="mx-auto max-w-7xl px-6 py-20 md:py-28">
          <div className="space-y-6 text-center">
            <div className="mx-auto h-8 w-64 skeleton-light rounded-full" />
            <div className="mx-auto h-16 w-full max-w-3xl skeleton-light rounded-2xl" />
            <div className="mx-auto h-6 w-full max-w-2xl skeleton-light rounded-lg" />
            <div className="mt-10 flex justify-center gap-4">
              <div className="h-12 w-40 skeleton-light rounded-full" />
              <div className="h-12 w-32 skeleton-light rounded-full" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-charcoal/10 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-32 skeleton-light rounded-2xl" />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-8">
          <div className="h-8 w-48 skeleton-light rounded-lg" />
          <div className="mt-2 h-4 w-64 skeleton-light rounded" />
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
