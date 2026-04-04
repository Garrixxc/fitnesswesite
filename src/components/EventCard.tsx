'use client';

import { Sport } from '@/generated/client';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, MapPin, TrendingUp } from 'lucide-react';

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
    RUN: 'from-accent/20 to-accent/10 border-accent/30',
    CYCLING: 'from-primary/20 to-primary/10 border-primary/30',
    SWIM: 'from-primary-300/20 to-primary-400/10 border-primary-300/30',
    TRIATHLON: 'from-accent-400/20 to-primary/10 border-accent-400/30',
    TREK: 'from-primary-500/20 to-primary-600/10 border-primary-500/30',
    OTHER: 'from-muted/20 to-muted/10 border-muted/30',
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
            <div className="group relative overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0B1120] shadow-card transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1 hover:border-primary/30">
                {/* Image */}
                <div className="relative aspect-[16/9] overflow-hidden bg-[#020617]">
                    {event.coverImage ? (
                        <Image
                            src={event.coverImage}
                            alt={event.title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#0B1120] to-[#020617]">
                            <span className="text-6xl opacity-50">{sportIcons[event.sport]}</span>
                        </div>
                    )}

                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Sport badge */}
                    <div className={`absolute left-3 top-3 rounded-full border bg-gradient-to-br px-3 py-1 text-xs font-semibold backdrop-blur-md ${sportColors[event.sport]}`}>
                        {event.sport}
                    </div>

                    {/* Featured badge */}
                    {event.featured && (
                        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent-300 backdrop-blur-md">
                            <TrendingUp className="h-3 w-3" />
                            Featured
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="p-5">
                    <h3 className="font-heading text-lg font-bold leading-tight text-white group-hover:text-primary-300 transition-colors">
                        {event.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm text-[#9CA3AF]">
                        {event.description}
                    </p>

                    {/* Meta info */}
                    <div className="mt-4 space-y-2 text-sm text-[#9CA3AF]">
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-primary-400" />
                            <span>
                                {eventDate.toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                })}
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-primary-400" />
                            <span>{event.city || event.location}</span>
                        </div>
                    </div>

                    {/* Rating */}
                    {event.rating && event.reviewCount > 0 && (
                        <div className="mt-3 flex items-center gap-2 text-sm">
                            <div className="flex items-center gap-1">
                                <span className="text-accent-400">★</span>
                                <span className="font-semibold text-white">{event.rating.toFixed(1)}</span>
                            </div>
                            <span className="text-[#9CA3AF]">({event.reviewCount} reviews)</span>
                        </div>
                    )}

                    {/* CTA */}
                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                        <div className="flex items-center gap-1.5 font-semibold text-primary-300">
                            <span className="h-2 w-2 rounded-full bg-primary-400 animate-pulse" />
                            Free Entry
                        </div>

                        <button className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-primary/90 hover:shadow-brand hover:-translate-y-0.5">
                            {isUpcoming ? 'Register Now' : 'View Details'}
                        </button>
                    </div>
                </div>
            </div>
        </Link>
    );
}
