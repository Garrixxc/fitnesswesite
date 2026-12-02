import { Sport } from '@/generated/client';

/** Sport colors: Running=teal, Cycling=orange, Swimming=blue, Triathlon=purple */
export const SPORT_COLORS: Record<Sport, string> = {
  RUN: 'sport-run',
  CYCLING: 'sport-cycling',
  SWIM: 'sport-swim',
  TRIATHLON: 'sport-triathlon',
  TREK: 'sport-trek',
  CRICKET: 'sport-cricket',
  OTHER: 'sport-other',
};

/** Hex colors for sport badges/dots (no Tailwind class needed) */
export const SPORT_COLOR_HEX: Record<Sport, string> = {
  RUN: '#0d9488',
  CYCLING: '#ea580c',
  SWIM: '#2563eb',
  TRIATHLON: '#7c3aed',
  TREK: '#16a34a',
  CRICKET: '#1e3a8a',
  OTHER: '#64748b',
};

export const SPORT_LABELS: Record<Sport, string> = {
  RUN: 'Running',
  CYCLING: 'Cycling',
  SWIM: 'Swimming',
  TRIATHLON: 'Triathlon',
  TREK: 'Trek',
  CRICKET: 'Cricket',
  OTHER: 'Other',
};

/** Event type options per sport (for badges and admin multi-select) */
export const EVENT_TYPES_BY_SPORT: Record<Sport, { value: string; label: string }[]> = {
  RUN: [
    { value: '5K', label: '5K' },
    { value: '10K', label: '10K' },
    { value: '21K', label: '21K Half Marathon' },
    { value: '42K', label: '42K Marathon' },
    { value: 'Fun Run', label: 'Fun Run' },
  ],
  CYCLING: [
    { value: '20km', label: '20km' },
    { value: '50km', label: '50km' },
    { value: '100km', label: '100km' },
    { value: 'Gran Fondo', label: 'Gran Fondo' },
  ],
  SWIM: [
    { value: '1km', label: '1km' },
    { value: '2km', label: '2km' },
    { value: '5km', label: '5km' },
    { value: 'Open Water', label: 'Open Water' },
  ],
  TRIATHLON: [
    { value: 'Sprint', label: 'Sprint' },
    { value: 'Olympic', label: 'Olympic' },
    { value: 'Half', label: 'Half Ironman' },
    { value: 'Full', label: 'Full Ironman' },
  ],
  TREK: [
    { value: 'Daytime', label: 'Daytime' },
    { value: 'Nighttime', label: 'Nighttime' },
    { value: 'One Day', label: 'One Day' },
    { value: 'Multi Day', label: 'Multi Day' },
  ],
  CRICKET: [
    { value: 'Box Cricket', label: 'Box Cricket' },
    { value: 'Tennis Ball', label: 'Tennis Ball' },
    { value: 'Leather Ball', label: 'Leather Ball' },
    { value: 'Auction League', label: 'Auction League' },
  ],
  OTHER: [
    { value: 'Custom', label: 'Custom' },
  ],
};

export const SPORT_OPTIONS = Object.entries(SPORT_LABELS).map(([value, label]) => ({
  value: value as Sport,
  label,
}));

export function getEventTypesForSport(sport: Sport) {
  return EVENT_TYPES_BY_SPORT[sport] ?? EVENT_TYPES_BY_SPORT.OTHER;
}

/** Difficulty (stored in tags) */
export const DIFFICULTY_OPTIONS = [
  { value: 'Beginner', label: 'Beginner' },
  { value: 'Intermediate', label: 'Intermediate' },
  { value: 'Elite', label: 'Elite' },
] as const;

/** Race mood (stored in tags) */
export const RACE_MOOD_OPTIONS = [
  { value: 'Chill', label: 'Chill' },
  { value: 'Competitive', label: 'Competitive' },
  { value: 'Scenic', label: 'Scenic' },
  { value: 'Fast Course', label: 'Fast Course' },
] as const;
