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
    primary: 'bg-charcoal/10 text-charcoal',
    accent: 'bg-warm-beige text-charcoal',
    green: 'bg-emerald-100 text-emerald-700',
    blue: 'bg-sky-100 text-sky-700',
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-charcoal/70">{title}</p>
          <p className="mt-2 font-heading text-3xl font-bold text-charcoal">{value}</p>
          {trend && (
            <div className="mt-2 flex items-center gap-1 text-sm">
              <span className={trend.isPositive ? 'text-emerald-600' : 'text-red-600'}>
                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
              </span>
              <span className="text-charcoal/60">vs last month</span>
            </div>
          )}
        </div>
        <div className={`rounded-xl p-3 ${colorClasses[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}
