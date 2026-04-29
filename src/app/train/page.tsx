import { Suspense } from 'react';
import { Metadata } from 'next';
import { TrainTabs } from '@/components/train/TrainTabs';

export const metadata: Metadata = {
    title: 'Train — AthleteCult',
    description: 'Expert training plans and guided home workouts. Build your base, raise your threshold, and cross every finish line.',
    alternates: {
        canonical: '/train',
    },
};

type Tab = 'plans' | 'workouts';

function isValidTab(value: string | undefined): value is Tab {
    return value === 'plans' || value === 'workouts';
}

interface TrainPageProps {
    searchParams: Promise<{ tab?: string }>;
}

export default async function TrainPage(props: TrainPageProps) {
    const searchParams = await props.searchParams;
    const defaultTab: Tab = isValidTab(searchParams.tab) ? searchParams.tab : 'plans';

    return (
        <div className="min-h-screen bg-warm-beige/30 text-charcoal">
            {/* Hero */}
            <section className="relative overflow-hidden border-b border-charcoal/10 bg-white pb-12 pt-12 md:pb-16 md:pt-20">
                <div className="absolute inset-0 -z-10 bg-grid-light opacity-60" />
                <div className="relative mx-auto max-w-7xl px-6">
                    <div className="text-center">
                        <h1 className="text-5xl font-bold tracking-tight text-charcoal sm:text-7xl lg:text-8xl">
                            Train <span className="font-handwriting text-primary">Smarter</span>
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-xl text-charcoal/60">
                            Expert plans for every race distance. Guided home workouts for every day.
                            Pick your path and get to work.
                        </p>
                    </div>
                </div>
            </section>

            {/* Tabs + content — Suspense required for useSearchParams inside TrainTabs */}
            <Suspense fallback={
                <div className="flex items-center justify-center py-24">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-charcoal/20 border-t-charcoal" />
                </div>
            }>
                <TrainTabs defaultTab={defaultTab} />
            </Suspense>
        </div>
    );
}
