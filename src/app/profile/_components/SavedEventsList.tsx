'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, Calendar, MapPin, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface SavedEvent {
    id: string;
    reminderDays: number | null;
    event: {
        id: string;
        slug: string;
        title: string;
        sport: string;
        startDate: string;
        location: string;
        city: string | null;
        coverImage: string | null;
    };
}

interface SavedEventsListProps {
    savedEvents: SavedEvent[];
    onRefresh: () => void;
}

export function SavedEventsList({ savedEvents, onRefresh }: SavedEventsListProps) {
    const [loading, setLoading] = useState<string | null>(null);

    const handleUnsave = async (eventId: string) => {
        setLoading(eventId);
        try {
            const res = await fetch('/api/save-event', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ eventId }),
            });

            if (!res.ok) throw new Error('Failed to unsave event');

            toast.success('Event removed from saved list');
            onRefresh();
        } catch (error) {
            toast.error('Failed to unsave event');
        } finally {
            setLoading(null);
        }
    };

    const handleReminderChange = async (eventId: string, reminderDays: number | null) => {
        try {
            const res = await fetch('/api/save-event', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ eventId, reminderDays }),
            });

            if (!res.ok) throw new Error('Failed to update reminder');

            toast.success('Reminder preference updated');
            onRefresh();
        } catch (error) {
            toast.error('Failed to update reminder');
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    if (savedEvents.length === 0) {
        return (
            <div className="rounded-3xl border border-charcoal/10 bg-white p-8 shadow-sm">
                <div className="text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-light-grey">
                        <Heart className="h-8 w-8 text-charcoal/30" />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-charcoal">No saved events yet</h3>
                    <p className="mt-2 text-sm text-charcoal/60">
                        Save events to build your wishlist and get reminders
                    </p>
                    <Link
                        href="/events"
                        className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-white transition-all hover:bg-primary/90 active:scale-95"
                    >
                        Browse Events
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {savedEvents.map((savedEvent) => {
                const { event } = savedEvent;
                const isPast = new Date(event.startDate) < new Date();

                return (
                    <div
                        key={savedEvent.id}
                        className={`
              rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm transition-all
              ${isPast ? 'opacity-60' : ''}
            `}
                    >
                        <div className="flex gap-4">
                            {/* Event Image */}
                            {event.coverImage && (
                                <Link
                                    href={`/events/${event.slug}`}
                                    className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl"
                                >
                                    <Image
                                        src={event.coverImage}
                                        alt={event.title}
                                        fill
                                        className="object-cover transition-transform hover:scale-105"
                                    />
                                </Link>
                            )}

                            {/* Event Details */}
                            <div className="flex-1 min-w-0">
                                <Link
                                    href={`/events/${event.slug}`}
                                    className="group block"
                                >
                                    <h4 className="font-semibold text-charcoal group-hover:text-primary truncate">
                                        {event.title}
                                    </h4>
                                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-charcoal/60">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />
                                            {formatDate(event.startDate)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <MapPin className="h-3 w-3" />
                                            {event.location}
                                        </span>
                                    </div>
                                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-light-grey px-2.5 py-1 text-xs font-medium text-charcoal">
                                        {event.sport}
                                    </div>
                                </Link>

                                {/* Reminder Selection */}
                                {!isPast && (
                                    <div className="mt-3 flex items-center gap-2">
                                        <label className="text-xs text-charcoal/60">Remind me:</label>
                                        <select
                                            value={savedEvent.reminderDays || ''}
                                            onChange={(e) =>
                                                handleReminderChange(
                                                    event.id,
                                                    e.target.value ? parseInt(e.target.value) : null
                                                )
                                            }
                                            className="rounded-lg border border-charcoal/10 bg-white px-2 py-1 text-xs text-charcoal focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20"
                                        >
                                            <option value="">No reminder</option>
                                            <option value="7">7 days before</option>
                                            <option value="14">14 days before</option>
                                            <option value="30">30 days before</option>
                                        </select>
                                    </div>
                                )}
                            </div>

                            {/* Unsave Button */}
                            <button
                                type="button"
                                onClick={() => handleUnsave(event.id)}
                                disabled={loading === event.id}
                                className="flex-shrink-0 rounded-lg p-2 text-charcoal/40 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                title="Remove from saved"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
