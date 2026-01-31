'use client';

import { Sport } from '@prisma/client';
import { useRouter, useSearchParams } from 'next/navigation';

const sports = [
    { value: Sport.RUN, label: 'Running', icon: '🏃', color: 'from-orange-500 to-red-500' },
    { value: Sport.CYCLING, label: 'Cycling', icon: '🚴', color: 'from-blue-500 to-cyan-500' },
    { value: Sport.SWIM, label: 'Swimming', icon: '🏊', color: 'from-cyan-500 to-teal-500' },
    { value: Sport.TRIATHLON, label: 'Triathlon', icon: '🏊🚴🏃', color: 'from-purple-500 to-pink-500' },
    { value: Sport.TREK, label: 'Trekking', icon: '🥾', color: 'from-green-500 to-emerald-500' },
    { value: Sport.OTHER, label: 'Other', icon: '🎯', color: 'from-gray-500 to-slate-500' },
];

export function SportFilter() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const selectedSport = searchParams.get('sport');

    const handleSportClick = (sport: Sport) => {
        const params = new URLSearchParams(searchParams);
        if (selectedSport === sport) {
            params.delete('sport');
        } else {
            params.set('sport', sport);
        }
        router.push(`/events?${params.toString()}`);
    };

    return (
        <div className="flex flex-wrap gap-3">
            {sports.map((sport) => {
                const isSelected = selectedSport === sport.value;
                return (
                    <button
                        key={sport.value}
                        onClick={() => handleSportClick(sport.value)}
                        className={`group relative overflow-hidden rounded-xl border px-6 py-3 font-semibold transition-all ${isSelected
                                ? `border-white/30 bg-gradient-to-br ${sport.color} text-white shadow-lg`
                                : 'border-white/10 bg-white/5 text-white/70 hover:border-white/20 hover:bg-white/10 hover:text-white'
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <span className="text-xl">{sport.icon}</span>
                            <span>{sport.label}</span>
                        </div>
                    </button>
                );
            })}
        </div>
    );
}
