'use client';

interface ProfileCompletenessProps {
    percentage: number;
}

export function ProfileCompleteness({ percentage }: ProfileCompletenessProps) {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-charcoal/60">Profile Completeness</span>
                <span className="text-sm font-bold text-charcoal">{percentage}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-charcoal/10">
                <div
                    className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}
