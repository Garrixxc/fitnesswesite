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
  title: "AthleteCult – Fuel Your Performance. Every Step of the Way.",
  description: "Discover and register for running, cycling, swimming, and triathlon events. Join a community that moves.",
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
