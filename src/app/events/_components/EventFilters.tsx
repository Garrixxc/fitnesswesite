'use client';

import { useRef } from 'react';
import { SPORT_OPTIONS, DIFFICULTY_OPTIONS, RACE_MOOD_OPTIONS, SPORT_COLORS, getEventTypesForSport } from '@/lib/events-constants';
import type { Sport } from '@prisma/client';

export interface EventFiltersState {
  sport: Sport | '';
  city: string;
  dateFrom: string;
  dateTo: string;
  price: 'all' | 'free' | 'paid';
  organizer: string;
  eventType: string;
  difficulty: string;
  raceMood: string;
}

const defaultFilters: EventFiltersState = {
  sport: '',
  city: '',
  dateFrom: '',
  dateTo: '',
  price: 'all',
  organizer: '',
  eventType: '',
  difficulty: '',
  raceMood: '',
};

interface EventFiltersProps {
  filters: EventFiltersState;
  onChange: (f: EventFiltersState) => void;
  cities: string[];
}

export function EventFilters({ filters, onChange, cities }: EventFiltersProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const setFilter = <K extends keyof EventFiltersState>(key: K, value: EventFiltersState[K]) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div
      ref={scrollRef}
      className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide md:flex-wrap md:overflow-visible"
      style={{ scrollSnapType: 'x mandatory' }}
    >
      {/* Sport - color-coded pills */}
      <div className="flex shrink-0 gap-2 md:flex-wrap">
        <button
          type="button"
          onClick={() => setFilter('sport', '')}
          className={`
            shrink-0 snap-start rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200
            ${!filters.sport ? 'bg-charcoal text-white shadow-sm' : 'bg-white text-charcoal border border-charcoal/15 hover:bg-light-grey'}
          `}
        >
          All Sports
        </button>
        {SPORT_OPTIONS.map(({ value, label }) => {
          const colorClass = SPORT_COLORS[value];
          const isSelected = filters.sport === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setFilter('sport', isSelected ? '' : value)}
              className={`
                shrink-0 snap-start rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200
                ${isSelected ? `bg-${colorClass} text-white shadow-sm` : 'bg-white text-charcoal border border-charcoal/15 hover:bg-light-grey'}
              `}
              style={isSelected ? { backgroundColor: colorClass === 'sport-run' ? '#0d9488' : colorClass === 'sport-cycling' ? '#ea580c' : colorClass === 'sport-swim' ? '#2563eb' : colorClass === 'sport-triathlon' ? '#7c3aed' : colorClass === 'sport-trek' ? '#16a34a' : '#64748b' } : undefined}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Event type (based on sport) */}
      <div className="flex shrink-0 gap-2 border-l border-charcoal/10 pl-2">
        <select
          value={filters.eventType}
          onChange={(e) => setFilter('eventType', e.target.value)}
          className="shrink-0 rounded-full border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal outline-none focus:border-charcoal/40"
        >
          <option value="">Any type</option>
          {getEventTypesForSport(filters.sport || 'RUN').map((opt) => (
            <option key={opt.value} value={opt.label}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Price */}
      <div className="ml-2 flex shrink-0 gap-2 border-l border-charcoal/10 pl-2 md:ml-0 md:border-l-0 md:pl-0">
        {(['all', 'free', 'paid'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setFilter('price', p)}
            className={`
              shrink-0 snap-start rounded-full px-4 py-2.5 text-sm font-medium capitalize transition-all duration-200
              ${filters.price === p ? 'bg-warm-beige text-charcoal border border-charcoal/10' : 'bg-white text-charcoal border border-charcoal/15 hover:border-charcoal/30 hover:bg-light-grey'}
            `}
          >
            {p === 'all' ? 'Any price' : p}
          </button>
        ))}
      </div>

      {/* City dropdown / pill - simplified: show input or a few city pills if we have suggestions */}
      {cities.length > 0 && (
        <div className="flex shrink-0 gap-2">
          <span className="hidden items-center text-sm text-charcoal/60 md:inline">City:</span>
          <select
            value={filters.city}
            onChange={(e) => setFilter('city', e.target.value)}
            className="shrink-0 rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition-all focus:border-charcoal/40"
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Difficulty */}
      <div className="flex shrink-0 gap-2 border-l border-charcoal/10 pl-2">
        <span className="hidden text-xs text-charcoal/50 md:inline">Difficulty:</span>
        {DIFFICULTY_OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter('difficulty', filters.difficulty === value ? '' : value)}
            className={`shrink-0 snap-start rounded-full px-3 py-2 text-xs font-medium ${filters.difficulty === value ? 'bg-charcoal text-white' : 'bg-white border border-charcoal/15 text-charcoal hover:bg-light-grey'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Race mood */}
      <div className="flex shrink-0 gap-2 border-l border-charcoal/10 pl-2">
        <span className="hidden text-xs text-charcoal/50 md:inline">Mood:</span>
        {RACE_MOOD_OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter('raceMood', filters.raceMood === value ? '' : value)}
            className={`shrink-0 snap-start rounded-full px-3 py-2 text-xs font-medium ${filters.raceMood === value ? 'bg-warm-beige text-charcoal border border-charcoal/10' : 'bg-white border border-charcoal/15 text-charcoal hover:bg-light-grey'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Date range */}
      <div className="flex shrink-0 gap-2">
        <input
          type="date"
          value={filters.dateFrom}
          onChange={(e) => setFilter('dateFrom', e.target.value)}
          className="w-32 shrink-0 rounded-full border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal outline-none focus:border-charcoal/40"
          placeholder="From"
        />
        <input
          type="date"
          value={filters.dateTo}
          onChange={(e) => setFilter('dateTo', e.target.value)}
          className="w-32 shrink-0 rounded-full border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal outline-none focus:border-charcoal/40"
          placeholder="To"
        />
      </div>
    </div>
  );
}

export { defaultFilters };
