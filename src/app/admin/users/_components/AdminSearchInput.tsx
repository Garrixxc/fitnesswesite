'use client';

import { Search } from 'lucide-react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';

export function AdminSearchInput({ defaultValue }: { defaultValue: string }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();

    function handleSearch(term: string) {
        const params = new URLSearchParams(searchParams);
        if (term) {
            params.set('q', term);
        } else {
            params.delete('q');
        }

        startTransition(() => {
            router.push(`${pathname}?${params.toString()}`);
        });
    }

    return (
        <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
            <input
                type="text"
                placeholder="Search by name or email..."
                defaultValue={defaultValue}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full rounded-xl border border-charcoal/10 bg-white py-2.5 pl-10 pr-4 text-sm text-charcoal outline-none transition-all focus:border-charcoal/30 focus:ring-4 focus:ring-charcoal/5"
            />
            {isPending && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <div className="h-3 w-3 animate-spin rounded-full border-2 border-charcoal/20 border-t-charcoal" />
                </div>
            )}
        </div>
    );
}
