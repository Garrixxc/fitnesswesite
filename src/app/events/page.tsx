import { EventsPageClient } from './_components/EventsPageClient';

export const revalidate = 0;

export default function EventsPage() {
  return (
    <main className="min-h-screen bg-white text-charcoal">
      <div className="border-b border-charcoal/10 bg-[#F5F5F5]">
        <div className="mx-auto max-w-6xl px-4 py-6 md:px-6" />
      </div>
      <EventsPageClient />
    </main>
  );
}
