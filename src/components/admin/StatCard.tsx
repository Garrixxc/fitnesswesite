import { LucideIcon } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    color?: 'primary' | 'accent' | 'green' | 'blue';
}

export function StatCard({ title, value, icon: Icon, trend, color = 'primary' }: StatCardProps) {
    const colorClasses = {
        primary: 'from-primary/20 to-primary/5 text-primary-300',
        accent: 'from-accent/20 to-accent/5 text-accent',
        green: 'from-green-500/20 to-green-500/5 text-green-400',
        blue: 'from-blue-500/20 to-blue-500/5 text-blue-400',
    };

    return (
        <div className="card-glass overflow-hidden p-6">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-text-muted">{title}</p>
                    <p className="mt-2 font-heading text-3xl font-bold text-white">{value}</p>

                    {trend && (
                        <div className="mt-2 flex items-center gap-1 text-sm">
                            <span className={trend.isPositive ? 'text-green-400' : 'text-red-400'}>
                                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                            </span>
                            <span className="text-text-muted">vs last month</span>
                        </div>
                    )}
                </div>

                <div className={`rounded-xl bg-gradient-to-br p-3 ${colorClasses[color]}`}>
                    <Icon className="h-6 w-6" />
                </div>
            </div>
        </div>
    );
}
