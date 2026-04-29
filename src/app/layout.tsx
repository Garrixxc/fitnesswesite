// src/app/layout.tsx
import "@/styles/globals.css";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { FooterAthleteCult } from "@/components/athletecult/FooterAthleteCult";
import { MobileBottomNav } from "@/components/athletecult/MobileBottomNav";
import { ToastProvider } from "@/components/ToastProvider";
import { Providers } from "@/components/Providers";
import { CookieConsent } from "@/components/CookieConsent";
import { Analytics } from "@vercel/analytics/react";

// NOTE: We deliberately do NOT set `dynamic = 'force-dynamic'` at the root.
// That setting opts every page out of static generation / ISR, which crushes
// SEO (no prerendered HTML for crawlers, no Vercel edge cache). Pages that
// truly need dynamic rendering (auth-dependent admin/profile/api routes)
// already opt-in individually. The Navbar reads session via a Client
// Component, so root layout itself is safe to be static.

export const metadata: Metadata = {
  metadataBase: new URL('https://athletecult.com'),
  title: {
    default: "AthleteCult — Marathons, Cycling Races & Training Plans in India",
    template: "%s | AthleteCult"
  },
  description: "Discover marathons, cycling races, triathlons & trekking events across India. Find expert-led training plans, running clubs near you, and the best races in Mumbai, Bengaluru, Delhi, and more.",
  keywords: [
    'marathon India', 'running events India', 'cycling races India',
    'triathlon India', 'half marathon', 'training plans',
    'running clubs India', 'fitness events Bengaluru',
    'Mumbai marathon', 'Delhi half marathon', 'Procam events',
    'IndiaRunning events', 'race calendar India',
  ],
  authors: [{ name: 'AthleteCult' }],
  creator: 'AthleteCult',
  publisher: 'AthleteCult',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://athletecult.com',
    siteName: 'AthleteCult',
    title: 'AthleteCult — Marathons, Cycling Races & Training Plans in India',
    description: "India's home for endurance events. Discover marathons, cycling races, triathlons, training plans, and running clubs across the country.",
    images: [
      {
        url: '/banners/og-default.jpg',
        width: 1200,
        height: 630,
        alt: 'AthleteCult — endurance sports community in India',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AthleteCult — India\'s Endurance Events Hub',
    description: 'Marathons, cycling races, triathlons, training plans & running clubs across India.',
    images: ['/banners/og-default.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon.svg', type: 'image/svg+xml' }
    ],
    apple: [
      { url: '/icon.svg', type: 'image/svg+xml' }
    ],
  },
  manifest: '/manifest.json',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script src="https://checkout.razorpay.com/v1/checkout.js" async></script>
      </head>
      <body className="min-h-dvh bg-white text-charcoal antialiased pb-20 md:pb-0">
        <Providers>
          <ToastProvider />

          <Navbar />

          <main>{children}</main>

          <FooterAthleteCult />

          <MobileBottomNav />

          <CookieConsent />
        </Providers>

        {/* Vercel Analytics - loads automatically in production */}
        <Analytics />
      </body>
    </html>
  );
}
