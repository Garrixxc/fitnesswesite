'use client';

import { Sport } from '@prisma/client';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, MapPin, Users, TrendingUp } from 'lucide-react';

interface EventCardProps {
    event: {
        id: string;
        slug: string;
        title: string;
        description: string;
        sport: Sport;
        startDate: Date;
        location: string;
        city?: string | null;
        coverImage?: string | null;
        featured: boolean;
        rating?: number | null;
        reviewCount: number;
        registrationTypes?: {
            id: string;
            name: string;
            price: number;
        }[];
    };
}

const sportColors = {
    RUN: 'from-orange-500/20 to-red-500/20 border-orange-500/30',
    CYCLING: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
    SWIM: 'from-cyan-500/20 to-teal-500/20 border-cyan-500/30',
    TRIATHLON: 'from-purple-500/20 to-pink-500/20 border-purple-500/30',
    TREK: 'from-green-500/20 to-emerald-500/20 border-green-500/30',
    OTHER: 'from-gray-500/20 to-slate-500/20 border-gray-500/30',
};

const sportIcons = {
    RUN: '🏃',
    CYCLING: '🚴',
    SWIM: '🏊',
    TRIATHLON: '🏊🚴🏃',
    TREK: '🥾',
    OTHER: '🎯',
};

export function EventCard({ event }: EventCardProps) {
    const minPrice = event.registrationTypes?.[0]?.price || 0;
    const eventDate = new Date(event.startDate);
    const isUpcoming = eventDate > new Date();

    return (
        <Link href={`/events/${event.slug}`}>
            <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm transition-all hover:border-white/20 hover:shadow-xl hover:shadow-indigo-500/10">
                {/* Image */}
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-800">
                    {event.coverImage ? (
                        <Image
                            src={event.coverImage}
                            alt={event.title}
                            fill
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-700 to-slate-800">
                            <span className="text-6xl">{sportIcons[event.sport]}</span>
                        </div>
                    )}

                    {/* Sport badge */}
                    <div className={`absolute left-3 top-3 rounded-full border bg-gradient-to-br px-3 py-1 text-xs font-semibold backdrop-blur-sm ${sportColors[event.sport]}`}>
                        {event.sport}
                    </div>

                    {/* Featured badge */}
                    {event.featured && (
                        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full border border-yellow-500/30 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                            <TrendingUp className="h-3 w-3" />
                            Featured
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="p-5">
                    <h3 className="text-lg font-bold leading-tight group-hover:text-indigo-400 transition-colors">
                        {event.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm text-slate-400">
                        {event.description}
                    </p>

                    {/* Meta info */}
                    <div className="mt-4 space-y-2 text-sm text-slate-400">
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>
                                {eventDate.toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                })}
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>{event.city || event.location}</span>
                        </div>
                    </div>

                    {/* Rating */}
                    {event.rating && event.reviewCount > 0 && (
                        <div className="mt-3 flex items-center gap-2 text-sm">
                            <div className="flex items-center gap-1">
                                <span className="text-yellow-400">★</span>
                                <span className="font-semibold">{event.rating.toFixed(1)}</span>
                            </div>
                            <span className="text-slate-500">({event.reviewCount} reviews)</span>
                        </div>
                    )}

                    {/* Price & CTA */}
                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                        <div>
                            <div className="text-xs text-slate-500">Starting from</div>
                            <div className="text-xl font-bold text-indigo-400">₹{minPrice.toLocaleString()}</div>
                        </div>

                        <button className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-400">
                            {isUpcoming ? 'Register' : 'View Details'}
                        </button>
                    </div>
                </div>
            </div>
        </Link>
    );
}
