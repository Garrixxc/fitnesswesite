import { Metadata } from 'next';
import { EventsPageClient } from './_components/EventsPageClient';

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
      <EventsPageClient />
    </main>
  );
}
