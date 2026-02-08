'use client';

const GOALS = [
    { value: 'just-start', label: 'Just start' },
    { value: 'get-fitter', label: 'Get fitter' },
    { value: 'race-fast', label: 'Race fast' },
    { value: 'explore-scenic', label: 'Explore scenic' },
    { value: 'train-big-event', label: 'Train for a big event' },
];

interface GoalSelectorProps {
    selected: string | null;
    onChange: (goal: string | null) => void;
}

export function GoalSelector({ selected, onChange }: GoalSelectorProps) {
    return (
        <div className="flex flex-wrap gap-2">
            {GOALS.map((goal) => {
                const isSelected = selected === goal.value;
                return (
                    <button
                        key={goal.value}
                        type="button"
                        onClick={() => onChange(isSelected ? null : goal.value)}
                        className={`
              flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all
              ${isSelected
                                ? 'bg-primary text-white shadow-md'
                                : 'border-2 border-charcoal/10 bg-white text-charcoal hover:border-primary/30 hover:bg-primary/5'
                            }
            `}
                    >
                        <span>{goal.label}</span>
                    </button>
                );
            })}
        </div>
    );
}
