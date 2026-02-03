// src/app/layout.tsx
import "@/styles/globals.css";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ToastProvider } from "@/components/ToastProvider";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: "FitnessHub - India's Premier Fitness Event Platform",
  description: "Discover and register for running, cycling, swimming, and triathlon events across India. Join thousands of athletes in their fitness journey.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script src="https://checkout.razorpay.com/v1/checkout.js" async></script>
      </head>
      <body className="min-h-dvh bg-[#020617] text-white antialiased">
        <Providers>
          <ToastProvider />

          {/* Navigation */}
          <Navbar />

          {/* Page Content */}
          <main>{children}</main>

          {/* Footer */}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
