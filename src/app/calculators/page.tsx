import { Metadata } from 'next';
import CalculatorsClient from './CalculatorsClient';

export const metadata: Metadata = {
    title: 'Fitness Calculators — Pace, BMI, BMR, Macros & Heart Rate Zones',
    description: 'Free fitness calculators for runners and athletes: running pace calculator, BMI, BMR, macro calculator, and heart rate training zones. Optimize your training with data.',
    keywords: [
        'running pace calculator', 'BMI calculator', 'BMR calculator',
        'macro calculator India', 'heart rate zones calculator',
        'fitness calculator', 'runner tools India',
    ],
    alternates: {
        canonical: '/calculators',
    },
    openGraph: {
        title: 'Fitness Calculators — Pace, BMI, BMR & More',
        description: 'Free tools to calculate running pace, BMI, BMR, macros, and heart rate training zones. Built for Indian athletes.',
        url: '/calculators',
        images: [{ url: '/banners/hero-run.jpg', width: 1200, height: 630, alt: 'AthleteCult fitness calculators' }],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Fitness Calculators — AthleteCult',
        description: 'Pace, BMI, BMR, macros & heart rate zones. Data-driven training tools for Indian athletes.',
        images: ['/banners/hero-run.jpg'],
    },
};

export default function CalculatorsPage() {
    return <CalculatorsClient />;
}
