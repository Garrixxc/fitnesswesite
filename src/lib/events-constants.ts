import { Sport } from '@prisma/client';

export const SPORT_LABELS: Record<Sport, string> = {
  RUN: 'Running',
  CYCLING: 'Cycling',
  SWIM: 'Swimming',
  TRIATHLON: 'Triathlon',
  TREK: 'Trek',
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
    { value: 'Day Trek', label: 'Day Trek' },
    { value: 'Multi-day', label: 'Multi-day' },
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
