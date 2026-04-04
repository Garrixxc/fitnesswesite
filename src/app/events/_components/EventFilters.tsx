'use client';

import { useRef } from 'react';
import { SPORT_OPTIONS, DIFFICULTY_OPTIONS, RACE_MOOD_OPTIONS, SPORT_COLORS, getEventTypesForSport } from '@/lib/events-constants';
import type { Sport } from '@/generated/client';

export interface EventFiltersState {
  sport: Sport | '';
  city: string;
  price: 'all' | 'free' | 'paid';
  eventType: string;
  difficulty: string;
  raceMood: string;
}

const defaultFilters: EventFiltersState = {
  sport: '',
  city: '',
  price: 'all',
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
      className="scrollbar-hide flex items-center gap-3 overflow-x-auto px-1 py-3"
    >
      {/* Sport Pills */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter('sport', '')}
          className={`
            shrink-0 rounded-full px-5 py-2 text-sm font-medium transition-all duration-300
            ${!filters.sport
              ? 'bg-charcoal text-white shadow-md'
              : 'border border-charcoal/10 bg-white text-charcoal/70 hover:bg-light-grey'}
          `}
        >
          All Sports
        </button>
        {SPORT_OPTIONS.map(({ value, label }) => {
          const isSelected = filters.sport === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setFilter('sport', isSelected ? '' : value)}
              className={`
                shrink-0 rounded-full px-5 py-2 text-sm font-medium transition-all duration-300
                ${isSelected
                  ? 'bg-charcoal text-white shadow-md'
                  : 'border border-charcoal/10 bg-white text-charcoal/70 hover:bg-light-grey'}
              `}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="h-6 w-px shrink-0 bg-charcoal/10" />

      {/* City Toggle */}
      {cities.length > 0 && (
        <select
          value={filters.city}
          onChange={(e) => setFilter('city', e.target.value)}
          className="shrink-0 rounded-full border border-charcoal/10 bg-white px-5 py-2 text-sm font-medium text-charcoal/70 outline-none transition-all hover:bg-light-grey focus:border-charcoal/30"
        >
          <option value="">Any City</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      )}

      {/* Difficulty Toggle */}
      <select
        value={filters.difficulty}
        onChange={(e) => setFilter('difficulty', e.target.value)}
        className="shrink-0 rounded-full border border-charcoal/10 bg-white px-5 py-2 text-sm font-medium text-charcoal/70 outline-none transition-all hover:bg-light-grey focus:border-charcoal/30"
      >
        <option value="">Difficulty</option>
        {DIFFICULTY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>

      {/* Mood Toggle */}
      <select
        value={filters.raceMood}
        onChange={(e) => setFilter('raceMood', e.target.value)}
        className="shrink-0 rounded-full border border-charcoal/10 bg-white px-5 py-2 text-sm font-medium text-charcoal/70 outline-none transition-all hover:bg-light-grey focus:border-charcoal/30"
      >
        <option value="">Mood</option>
        {RACE_MOOD_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>

      {/* Event Type (Dynamic) */}
      <select
        value={filters.eventType}
        onChange={(e) => setFilter('eventType', e.target.value)}
        className="shrink-0 rounded-full border border-charcoal/10 bg-white px-5 py-2 text-sm font-medium text-charcoal/70 outline-none transition-all hover:bg-light-grey focus:border-charcoal/30"
      >
        <option value="">Event Type</option>
        {getEventTypesForSport(filters.sport || 'RUN').map((opt) => (
          <option key={opt.value} value={opt.label}>{opt.label}</option>
        ))}
      </select>

      {/* Price Toggle */}
      <div className="flex shrink-0 gap-1 rounded-full border border-charcoal/5 bg-warm-beige/50 p-1">
        {(['all', 'free', 'paid'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setFilter('price', p)}
            className={`
              rounded-full px-4 py-1.5 text-xs font-medium capitalize transition-all
              ${filters.price === p ? 'bg-white text-charcoal shadow-sm' : 'text-charcoal/40 hover:text-charcoal'}
            `}
          >
            {p === 'all' ? 'Any Price' : p}
          </button>
        ))}
      </div>
    </div>
  );
}

export { defaultFilters };
