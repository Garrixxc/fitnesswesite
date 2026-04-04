'use client';

import { Sport } from '@/generated/client';
import { useRouter, useSearchParams } from 'next/navigation';

const sports = [
  { value: Sport.RUN, label: 'Running', icon: '🏃' },
  { value: Sport.CYCLING, label: 'Cycling', icon: '🚴' },
  { value: Sport.SWIM, label: 'Swimming', icon: '🏊' },
  { value: Sport.TRIATHLON, label: 'Triathlon', icon: '🏊🚴🏃' },
  { value: Sport.TREK, label: 'Trekking', icon: '🥾' },
  { value: Sport.OTHER, label: 'Other', icon: '🎯' },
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
            className={`flex items-center gap-2 rounded-full border-2 px-5 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] ${
              isSelected
                ? 'border-charcoal bg-charcoal text-white shadow-sm'
                : 'border-charcoal/20 bg-white text-charcoal/80 hover:border-charcoal/40 hover:bg-light-grey hover:text-charcoal'
            }`}
          >
            <span className="text-lg">{sport.icon}</span>
            <span>{sport.label}</span>
          </button>
        );
      })}
    </div>
  );
}
