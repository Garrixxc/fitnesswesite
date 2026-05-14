import { Metadata } from 'next';
import AboutClient from './AboutClient';

export const metadata: Metadata = {
    title: "About AthleteCult — India's Endurance Sports Community",
    description: "AthleteCult is India's home for endurance athletes. We help runners, cyclists, triathletes, and fitness lovers discover events, connect with clubs, and access expert training plans.",
    keywords: [
        'about AthleteCult', 'India sports community', 'running community India',
        'fitness platform India', 'endurance sports India', 'athlete community',
    ],
    alternates: {
        canonical: '/about',
    },
    openGraph: {
        title: "About AthleteCult — India's Endurance Sports Community",
        description: "India's home for endurance athletes. Discover marathons, clubs, and expert training on one beautiful platform.",
        url: '/about',
        images: [{ url: '/banners/hero-run.jpg', width: 1200, height: 630, alt: 'AthleteCult — endurance sports community' }],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'About AthleteCult',
        description: "India's home for endurance athletes — marathons, clubs, training plans.",
        images: ['/banners/hero-run.jpg'],
    },
};

export default function AboutPage() {
    return <AboutClient />;
}
