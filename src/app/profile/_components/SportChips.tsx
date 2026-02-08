'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';

const SPORTS = [
    { value: 'RUNNING', label: 'Running' },
    { value: 'CYCLING', label: 'Cycling' },
    { value: 'SWIMMING', label: 'Swimming' },
    { value: 'TRIATHLON', label: 'Triathlon' },
    { value: 'TREK', label: 'Trek' },
    { value: 'GYM', label: 'Gym' },
    { value: 'YOGA', label: 'Yoga' },
    { value: 'OTHER', label: 'Other' },
];

interface SportChipsProps {
    selected: string[];
    onChange: (sports: string[]) => void;
}

export function SportChips({ selected, onChange }: SportChipsProps) {
    const toggleSport = (sport: string) => {
        if (selected.includes(sport)) {
            onChange(selected.filter((s) => s !== sport));
        } else {
            onChange([...selected, sport]);
        }
    };

    return (
        <div className="flex flex-wrap gap-2">
            {SPORTS.map((sport) => {
                const isSelected = selected.includes(sport.value);
                return (
                    <button
                        key={sport.value}
                        type="button"
                        onClick={() => toggleSport(sport.value)}
                        className={`
              group relative flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all
              ${isSelected
                                ? 'bg-primary text-white shadow-md'
                                : 'border-2 border-charcoal/10 bg-white text-charcoal hover:border-primary/30 hover:bg-primary/5'
                            }
            `}
                    >
                        <span>{sport.label}</span>
                        {isSelected && (
                            <Check className="h-4 w-4" />
                        )}
                    </button>
                );
            })}
        </div>
    );
}
