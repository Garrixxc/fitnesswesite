import { ReactNode } from 'react';
import Link from 'next/link';

interface EmptyStateProps {
    icon: ReactNode;
    headline: string;
    subtext: string;
    cta?: { label: string; href: string };
}

export function EmptyState({ icon, headline, subtext, cta }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-28 text-center">
            <div className="mb-6 text-charcoal/15">{icon}</div>
            <h3 className="text-xl font-bold text-charcoal">{headline}</h3>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-charcoal/50">{subtext}</p>
            {cta && (
                <Link
                    href={cta.href}
                    className="mt-8 inline-flex items-center rounded-full bg-charcoal px-7 py-3 text-sm font-bold text-white transition-all hover:bg-primary active:scale-95"
                >
                    {cta.label}
                </Link>
            )}
        </div>
    );
}
