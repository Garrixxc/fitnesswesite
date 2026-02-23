'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { Sport, ClubType } from '@/generated/client';
import { Search, MapPin, Trophy, ShieldCheck, X } from 'lucide-react';

interface ClubFiltersProps {
    cities: string[];
}

export function ClubFilters({ cities }: ClubFiltersProps) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const createQueryString = useCallback(
        (name: string, value: string) => {
            const params = new URLSearchParams(searchParams.toString());
            if (value) {
                params.set(name, value);
            } else {
                params.delete(name);
            }
            return params.toString();
        },
        [searchParams]
    );

    const handleFilterChange = (name: string, value: string) => {
        router.push(`/clubs?${createQueryString(name, value)}`, { scroll: false });
    };

    const clearFilters = () => {
        router.push('/clubs');
    };

    const activeFiltersCount = Array.from(searchParams.keys()).filter(k => k !== 'page').length;

    return (
        <div className="space-y-6">
            {/* Search Bar */}
            <div className="relative group">
                <Search className="absolute left-6 top-1/2 h-5 w-5 -translate-y-1/2 text-charcoal/30 group-focus-within:text-primary transition-colors" />
                <input
                    type="text"
                    placeholder="Search for a club by name..."
                    defaultValue={searchParams.get('q') || ''}
                    onChange={(e) => {
                        const val = e.target.value;
                        const timer = setTimeout(() => handleFilterChange('q', val), 500);
                        return () => clearTimeout(timer);
                    }}
                    className="w-full rounded-[2rem] border border-charcoal/10 bg-white py-5 pl-16 pr-6 outline-none transition-all focus:border-primary/50 focus:ring-8 focus:ring-primary/5 text-lg"
                />
            </div>

            {/* Filter Chips / Selectors */}
            <div className="flex flex-wrap items-center gap-3">
                {/* City Filter */}
                <div className="relative">
                    <select
                        value={searchParams.get('city') || ''}
                        onChange={(e) => handleFilterChange('city', e.target.value)}
                        className="appearance-none rounded-full border border-charcoal/10 bg-white px-6 py-3 pr-10 text-sm font-bold text-charcoal outline-none hover:border-primary/30 transition-all cursor-pointer"
                    >
                        <option value="">All Cities</option>
                        {cities.map(city => city && (
                            <option key={city} value={city}>{city}</option>
                        ))}
                    </select>
                    <MapPin className="absolute right-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 pointer-events-none text-primary/40" />
                </div>

                {/* Sport Filter */}
                <div className="relative">
                    <select
                        value={searchParams.get('sport') || ''}
                        onChange={(e) => handleFilterChange('sport', e.target.value)}
                        className="appearance-none rounded-full border border-charcoal/10 bg-white px-6 py-3 pr-10 text-sm font-bold text-charcoal outline-none hover:border-primary/30 transition-all cursor-pointer"
                    >
                        <option value="">All Sports</option>
                        {Object.values(Sport).map(sport => (
                            <option key={sport} value={sport}>{sport}</option>
                        ))}
                    </select>
                    <Trophy className="absolute right-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 pointer-events-none text-primary/40" />
                </div>

                {/* Type Filter */}
                <div className="relative">
                    <select
                        value={searchParams.get('type') || ''}
                        onChange={(e) => handleFilterChange('type', e.target.value)}
                        className="appearance-none rounded-full border border-charcoal/10 bg-white px-6 py-3 pr-10 text-sm font-bold text-charcoal outline-none hover:border-primary/30 transition-all cursor-pointer"
                    >
                        <option value="">All Types</option>
                        {Object.values(ClubType).map(type => (
                            <option key={type} value={type}>{type.replace('_', ' ')}</option>
                        ))}
                    </select>
                </div>

                {/* Verified Filter Toggle */}
                <button
                    onClick={() => handleFilterChange('verified', searchParams.get('verified') === 'true' ? '' : 'true')}
                    className={`flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-bold transition-all ${searchParams.get('verified') === 'true'
                            ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20'
                            : 'bg-white border-charcoal/10 text-charcoal hover:border-primary/30'
                        }`}
                >
                    <ShieldCheck className={`h-4 w-4 ${searchParams.get('verified') === 'true' ? 'text-white' : 'text-blue-500'}`} />
                    Verified Only
                </button>

                {/* Clear Filters */}
                {activeFiltersCount > 0 && (
                    <button
                        onClick={clearFilters}
                        className="flex items-center gap-2 rounded-full bg-charcoal px-6 py-3 text-sm font-bold text-white transition-all hover:bg-red-500 active:scale-95"
                    >
                        <X className="h-4 w-4" />
                        Clear
                    </button>
                )}
            </div>

            {activeFiltersCount > 0 && (
                <div className="text-xs font-bold uppercase tracking-widest text-charcoal/40 pt-2 px-1">
                    Showing results for: {Array.from(searchParams.entries()).map(([k, v]) => v ? `${k}=${v}` : null).filter(Boolean).join(', ')}
                </div>
            )}
        </div>
    );
}
