'use client';

import { Check } from 'lucide-react';

const EVENT_TYPES_BY_SPORT: Record<string, string[]> = {
    RUNNING: ['5K', '10K', '21K', '42K', 'Ultra'],
    CYCLING: ['20K', '50K', '100K', 'Gran Fondo'],
    SWIMMING: ['1K', '2K', '5K', 'Open Water'],
    TRIATHLON: ['Sprint', 'Olympic', '70.3', 'Full'],
    TREK: ['Day Hike', 'Multi-day', 'Summit'],
    GYM: ['Strength', 'CrossFit', 'Bodybuilding'],
    YOGA: ['Hatha', 'Vinyasa', 'Ashtanga', 'Power'],
    OTHER: ['Fun Run', 'Obstacle', 'Adventure'],
};

interface EventTypeChipsProps {
    selectedSports: string[];
    eventTypesBySport: Record<string, string[]>;
    onChange: (eventTypesBySport: Record<string, string[]>) => void;
}

export function EventTypeChips({ selectedSports, eventTypesBySport, onChange }: EventTypeChipsProps) {
    const toggleEventType = (sport: string, eventType: string) => {
        const current = eventTypesBySport[sport] || [];
        const updated = current.includes(eventType)
            ? current.filter((t) => t !== eventType)
            : [...current, eventType];

        onChange({
            ...eventTypesBySport,
            [sport]: updated,
        });
    };

    if (selectedSports.length === 0) {
        return (
            <div className="rounded-2xl border-2 border-dashed border-charcoal/10 bg-light-grey/30 p-6 text-center">
                <p className="text-sm text-charcoal/60">
                    Select sports above to choose your preferred event types
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {selectedSports.map((sport) => {
                const eventTypes = EVENT_TYPES_BY_SPORT[sport] || [];
                const selected = eventTypesBySport[sport] || [];

                return (
                    <div key={sport} className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal/50">
                            {sport.charAt(0) + sport.slice(1).toLowerCase()} Events
                        </h4>
                        <div className="flex flex-wrap gap-2">
                            {eventTypes.map((eventType) => {
                                const isSelected = selected.includes(eventType);
                                return (
                                    <button
                                        key={eventType}
                                        type="button"
                                        onClick={() => toggleEventType(sport, eventType)}
                                        className={`
                      flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all
                      ${isSelected
                                                ? 'bg-charcoal text-white shadow-sm'
                                                : 'border border-charcoal/15 bg-white text-charcoal hover:border-charcoal/30 hover:bg-light-grey'
                                            }
                    `}
                                    >
                                        {eventType}
                                        {isSelected && <Check className="h-3.5 w-3.5" />}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
