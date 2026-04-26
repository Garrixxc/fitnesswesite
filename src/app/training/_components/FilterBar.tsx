'use client';

import { useState } from 'react';

type FilterBarProps = {
    onFilterChange: (filters: { sport?: string; level?: string }) => void;
};

const SPORTS = [
    { value: '', label: 'All Sports' },
    { value: 'RUN', label: 'Running' },
    { value: 'CYCLING', label: 'Cycling' },
    { value: 'TRIATHLON', label: 'Triathlon' },
    { value: 'SWIM', label: 'Swimming' },
    { value: 'TREK', label: 'Trekking' },
    { value: 'OTHER', label: 'Strength' },
];

const LEVELS = [
    { value: '', label: 'All Levels' },
    { value: 'BEGINNER', label: 'Beginner' },
    { value: 'INTERMEDIATE', label: 'Intermediate' },
    { value: 'ADVANCED', label: 'Advanced' },
    { value: 'ELITE', label: 'Elite' },
];

export function FilterBar({ onFilterChange }: FilterBarProps) {
    const [selectedSport, setSelectedSport] = useState('');
    const [selectedLevel, setSelectedLevel] = useState('');

    const handleSportChange = (sport: string) => {
        setSelectedSport(sport);
        onFilterChange({ sport: sport || undefined, level: selectedLevel || undefined });
    };

    const handleLevelChange = (level: string) => {
        setSelectedLevel(level);
        onFilterChange({ sport: selectedSport || undefined, level: level || undefined });
    };

    return (
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-center">
            {/* Sport Filter */}
            <div className="flex flex-wrap gap-2">
                {SPORTS.map((sport) => (
                    <button
                        key={sport.value}
                        onClick={() => handleSportChange(sport.value)}
                        className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${selectedSport === sport.value
                                ? 'bg-charcoal text-white'
                                : 'bg-white text-charcoal/70 hover:bg-warm-beige/30 border border-charcoal/10'
                            }`}
                    >
                        {sport.label}
                    </button>
                ))}
            </div>

            {/* Level Filter */}
            <div className="flex flex-wrap gap-2">
                {LEVELS.map((level) => (
                    <button
                        key={level.value}
                        onClick={() => handleLevelChange(level.value)}
                        className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${selectedLevel === level.value
                                ? 'bg-primary text-white'
                                : 'bg-white text-charcoal/70 hover:bg-warm-beige/30 border border-charcoal/10'
                            }`}
                    >
                        {level.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
