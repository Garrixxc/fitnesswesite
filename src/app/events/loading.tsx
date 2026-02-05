import { EventCardSkeleton } from '@/components/EventCardSkeleton';

export default function EventsLoading() {
  return (
    <main className="min-h-screen bg-white text-charcoal">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-8">
          <div className="h-10 w-64 skeleton-light rounded-lg" />
          <div className="mt-4 h-4 w-96 skeleton-light rounded" />
        </div>

        <div className="mb-8 flex gap-4">
          <div className="h-10 w-32 skeleton-light rounded-full" />
          <div className="h-10 w-32 skeleton-light rounded-full" />
          <div className="h-10 w-32 skeleton-light rounded-full" />
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </main>
  );
}
