'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import Link from 'next/link';

export function CookieConsent() {
    const [showBanner, setShowBanner] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check if user has already made a choice
        const consent = localStorage.getItem('cookie-consent');
        if (!consent) {
            setShowBanner(true);
        } else if (consent === 'accepted') {
            // Initialize Google Analytics if consent was given
            initializeAnalytics();
        }
        setIsLoading(false);
    }, []);

    const initializeAnalytics = () => {
        // Google Analytics initialization
        const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

        if (measurementId && typeof window !== 'undefined') {
            // Check if already loaded
            if ((window as any).gtag) return;

            // Initialize dataLayer first
            window.dataLayer = window.dataLayer || [];

            // Define gtag function globally
            (window as any).gtag = function (...args: any[]) {
                window.dataLayer.push(args);
            };

            // Initialize with current time
            (window as any).gtag('js', new Date());
            (window as any).gtag('config', measurementId, {
                anonymize_ip: true,
            });

            // Load Google Analytics script
            const script = document.createElement('script');
            script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
            script.async = true;
            document.head.appendChild(script);
        }
    };

    const handleAccept = () => {
        localStorage.setItem('cookie-consent', 'accepted');
        initializeAnalytics();
        setShowBanner(false);
    };

    const handleDecline = () => {
        localStorage.setItem('cookie-consent', 'declined');
        setShowBanner(false);
    };

    if (isLoading || !showBanner) {
        return null;
    }

    return (
        <div className="fixed inset-x-0 bottom-0 z-50 pb-safe">
            <div className="mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
                <div className="relative rounded-2xl border border-charcoal/10 bg-white p-6 shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12)] backdrop-blur-sm">
                    <button
                        onClick={handleDecline}
                        className="absolute right-4 top-4 text-charcoal/40 transition-colors hover:text-charcoal"
                        aria-label="Close"
                    >
                        <X className="h-5 w-5" />
                    </button>

                    <div className="pr-8">
                        <h3 className="mb-2 text-lg font-bold text-charcoal">
                            We value your privacy
                        </h3>
                        <p className="mb-4 text-sm leading-relaxed text-charcoal/70">
                            We use cookies to improve your experience and analyze how our platform is used.
                            By clicking &quot;Accept&quot;, you consent to our use of cookies for analytics. You can
                            learn more in our{' '}
                            <Link href="/privacy" className="font-medium text-primary hover:underline">
                                Privacy Policy
                            </Link>
                            .
                        </p>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <button
                                onClick={handleAccept}
                                className="rounded-xl bg-charcoal px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-charcoal/90 active:scale-95"
                            >
                                Accept Cookies
                            </button>
                            <button
                                onClick={handleDecline}
                                className="rounded-xl border border-charcoal/20 bg-white px-6 py-2.5 text-sm font-semibold text-charcoal transition-all hover:bg-light-grey active:scale-95"
                            >
                                Decline
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// TypeScript declaration for gtag
declare global {
    interface Window {
        dataLayer: any[];
    }
}
