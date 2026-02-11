'use client';

import { ChevronLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ManageHeaderProps {
    title: string;
    description?: string;
    showBack?: boolean;
    backHref?: string;
    children?: React.ReactNode;
}

export function ManageHeader({
    title,
    description,
    showBack = false,
    backHref,
    children,
}: ManageHeaderProps) {
    const router = useRouter();

    return (
        <header className="border-b border-charcoal/10 bg-white px-8 py-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    {showBack && (
                        <button
                            onClick={() => (backHref ? router.push(backHref) : router.back())}
                            className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-charcoal/50 transition-colors hover:text-charcoal"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Back
                        </button>
                    )}
                    <h1 className="font-heading text-3xl font-extrabold tracking-tight text-charcoal">
                        {title}
                    </h1>
                    {description && (
                        <p className="mt-1 text-sm font-medium text-charcoal/60 md:text-base">
                            {description}
                        </p>
                    )}
                </div>
                <div className="flex items-center gap-3">{children}</div>
            </div>
        </header>
    );
}
