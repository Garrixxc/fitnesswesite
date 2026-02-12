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

// Force dynamic rendering to ensure session is always fresh
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  metadataBase: new URL('https://athletecult.com'),
  title: {
    default: "AthleteCult – Discover Your Next Race & Training Plan",
    template: "%s | AthleteCult"
  },
  description: "Join India's most vibrant community of runners, cyclists, and triathletes. Discover local races, expert-designed training plans, and connect with fitness professionals who share your passion.",
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://athletecult.com',
    siteName: 'AthleteCult',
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
