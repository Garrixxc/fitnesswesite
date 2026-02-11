import { Metadata } from 'next';
import { EventsPageClient } from './_components/EventsPageClient';
import { EventsAuthBanner } from './_components/EventsAuthBanner';

export const metadata: Metadata = {
  title: "Upcoming Races & Athletics Events in India",
  description: "Find your next challenge. Browse our curated list of marathons, cycling brevets, and triathlons across India. Filter by sport, city, and dates.",
  alternates: {
    canonical: '/events',
  },
};

export const revalidate = 0;

export default function EventsPage() {
  return (
    <main className="min-h-screen bg-white text-charcoal">
      <div className="border-b border-charcoal/10 bg-[#F5F5F5]">
        <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
          <EventsAuthBanner />
        </div>
      </div>
      <EventsPageClient />
    </main>
  );
}
