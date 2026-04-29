import { Metadata } from 'next';
import { EventsPageClient } from './_components/EventsPageClient';

export const metadata: Metadata = {
  title: "Marathons, Cycling Races & Triathlons in India — Race Calendar",
  description: "Find your next race. Browse 100+ marathons, half marathons, cycling brevets, triathlons, and trekking events across India. Filter by sport, city, distance, and date.",
  keywords: [
    'marathon India', 'half marathon India', 'race calendar India',
    'running events', 'cycling races India', 'triathlon India',
    'Procam events', 'IndiaRunning events', 'Mumbai marathon',
    'Delhi half marathon', 'Bengaluru 10K', 'Pune marathon',
  ],
  alternates: {
    canonical: '/events',
  },
  openGraph: {
    title: 'Marathons, Cycling Races & Triathlons in India',
    description: '100+ events across India. Marathons, half marathons, brevets, triathlons & treks. Find your next race.',
    url: '/events',
    images: [{ url: '/banners/hero-run.jpg' }],
  },
};

// Lower revalidate from 0 (always-dynamic) to 5 minutes — cache friendly,
// still fresh enough that a newly published event surfaces quickly. Big SEO win.
export const revalidate = 300;

export default function EventsPage() {
  return (
    <main className="min-h-screen bg-white text-charcoal">
      <EventsPageClient />
    </main>
  );
}
