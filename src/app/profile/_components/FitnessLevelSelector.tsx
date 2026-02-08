'use client';

const FITNESS_LEVELS = [
    { value: 'beginner', label: 'Beginner', description: 'Just getting started' },
    { value: 'intermediate', label: 'Intermediate', description: 'Regular training' },
    { value: 'advanced', label: 'Advanced', description: 'Competitive athlete' },
];

interface FitnessLevelSelectorProps {
    selected: string | null;
    onChange: (level: string | null) => void;
}

export function FitnessLevelSelector({ selected, onChange }: FitnessLevelSelectorProps) {
    return (
        <div className="grid gap-3 sm:grid-cols-3">
            {FITNESS_LEVELS.map((level) => {
                const isSelected = selected === level.value;
                return (
                    <button
                        key={level.value}
                        type="button"
                        onClick={() => onChange(level.value)}
                        className={`
              flex min-h-[80px] flex-col items-start justify-center rounded-2xl border-2 px-4 py-3 text-left transition-all
              ${isSelected
                                ? 'border-primary bg-primary/5 shadow-sm'
                                : 'border-charcoal/10 bg-white hover:border-primary/30 hover:bg-light-grey'
                            }
            `}
                    >
                        <span className={`text-sm font-bold ${isSelected ? 'text-primary' : 'text-charcoal'}`}>
                            {level.label}
                        </span>
                        <span className="mt-1 text-xs text-charcoal/60">{level.description}</span>
                    </button>
                );
            })}
        </div>
    );
}
