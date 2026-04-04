'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useCallback } from 'react';
import { TrainingPlansTab } from './TrainingPlansTab';
import { WorkoutsTab } from './WorkoutsTab';

type Tab = 'plans' | 'workouts';

const TABS: { id: Tab; label: string }[] = [
    { id: 'plans',    label: 'Training Plans' },
    { id: 'workouts', label: 'Workouts'       },
];

interface TrainTabsProps {
    defaultTab: Tab;
}

export function TrainTabs({ defaultTab }: TrainTabsProps) {
    const router      = useRouter();
    const pathname    = usePathname();
    const searchParams = useSearchParams();
    const activeTab   = (searchParams.get('tab') as Tab | null) ?? defaultTab;

    const switchTab = useCallback((tab: Tab) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('tab', tab);
        router.push(`${pathname}?${params.toString()}`, { scroll: false });
    }, [router, pathname, searchParams]);

    return (
        <>
            {/* Tab bar — full-width + sticky on mobile, inline on desktop */}
            <div className="sticky top-[65px] z-30 border-b border-charcoal/10 bg-white md:static md:border-none md:bg-transparent">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="flex">
                        {TABS.map(tab => {
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => switchTab(tab.id)}
                                    className={`relative flex-1 py-4 text-sm font-bold tracking-wide transition-colors md:flex-none md:px-2 md:py-5 md:mr-10 ${
                                        isActive
                                            ? 'text-charcoal'
                                            : 'text-charcoal/40 hover:text-charcoal/70'
                                    }`}
                                >
                                    {tab.label}
                                    {isActive && (
                                        <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-charcoal" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Tab content */}
            <div className="animate-fade-in">
                {activeTab === 'plans'    && <TrainingPlansTab />}
                {activeTab === 'workouts' && <WorkoutsTab />}
            </div>
        </>
    );
}
