'use client';

const FILTERS = [
    { label: 'All', value: null },
    { label: 'Beginner', value: 'Beginner' },
    { label: 'Intermediate', value: 'Intermediate' },
    { label: 'Advanced', value: 'Advanced' },
];

interface Props {
    selected: string | null;
    onSelect: (val: string | null) => void;
}

export function DifficultyFilter({ selected, onSelect }: Props) {
    return (
        <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-charcoal/50">Filter:</span>
            {FILTERS.map((f) => {
                const isActive = selected === f.value;
                return (
                    <button
                        key={f.label}
                        onClick={() => onSelect(f.value)}
                        className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${isActive
                                ? 'bg-charcoal text-white'
                                : 'border border-charcoal/15 bg-white text-charcoal/70 hover:border-charcoal/30 hover:text-charcoal'
                            }`}
                    >
                        {f.label}
                    </button>
                );
            })}
        </div>
    );
}
