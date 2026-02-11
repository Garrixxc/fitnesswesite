'use client';

import { useState } from 'react';
import { Calendar, MapPin, Timer, CheckCircle2, Clock, XCircle, Users } from 'lucide-react';
import Link from 'next/link';

interface Registration {
    id: string;
    status: 'CONFIRMED' | 'PENDING' | 'CANCELLED' | 'WAITLISTED';
    createdAt: string;
    registrationOption: {
        name: string;
    } | null;
    event: {
        id: string;
        slug: string;
        title: string;
        startDate: string;
        city: string | null;
        location: string;
        sport: string;
        coverImage: string | null;
    };
}

interface MyRegistrationsProps {
    registrations: Registration[];
}

export function MyRegistrations({ registrations }: MyRegistrationsProps) {
    const [filter, setFilter] = useState<'upcoming' | 'past'>('upcoming');

    const now = new Date();
    const upcoming = registrations.filter(r => new Date(r.event.startDate) >= now);
    const past = registrations.filter(r => new Date(r.event.startDate) < now);

    const displayedRegistrations = filter === 'upcoming' ? upcoming : past;

    const getStatusBadge = (status: Registration['status']) => {
        const styles = {
            CONFIRMED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            PENDING: 'bg-yellow-50 text-yellow-700 border-yellow-200',
            CANCELLED: 'bg-red-50 text-red-700 border-red-200',
            WAITLISTED: 'bg-blue-50 text-blue-700 border-blue-200',
        };

        const icons = {
            CONFIRMED: <CheckCircle2 className="h-3 w-3" />,
            PENDING: <Clock className="h-3 w-3" />,
            CANCELLED: <XCircle className="h-3 w-3" />,
            WAITLISTED: <Users className="h-3 w-3" />,
        };

        return (
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>
                {icons[status]}
                {status}
            </span>
        );
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    if (registrations.length === 0) {
        return (
            <div className="rounded-3xl border border-charcoal/10 bg-warm-beige/20 p-12 text-center">
                <Calendar className="mx-auto h-16 w-16 text-charcoal/30" />
                <h3 className="mt-4 font-heading text-xl font-bold text-charcoal">No Registrations Yet</h3>
                <p className="mt-2 text-sm text-charcoal/60">
                    Browse events and register for your first race!
                </p>
                <Link
                    href="/events"
                    className="mt-6 inline-block rounded-xl bg-charcoal px-6 py-3 text-sm font-semibold text-white transition-all hover:shadow-lg hover:-translate-y-0.5"
                >
                    Explore Events
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Filter Tabs */}
            <div className="flex items-center gap-2 border-b border-charcoal/10 pb-2">
                <button
                    onClick={() => setFilter('upcoming')}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${filter === 'upcoming'
                        ? 'bg-charcoal text-white'
                        : 'text-charcoal/60 hover:bg-light-grey hover:text-charcoal'
                        }`}
                >
                    Upcoming ({upcoming.length})
                </button>
                <button
                    onClick={() => setFilter('past')}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${filter === 'past'
                        ? 'bg-charcoal text-white'
                        : 'text-charcoal/60 hover:bg-light-grey hover:text-charcoal'
                        }`}
                >
                    Past ({past.length})
                </button>
            </div>

            {/* Registration Cards */}
            {displayedRegistrations.length === 0 ? (
                <div className="rounded-2xl border border-charcoal/10 bg-warm-beige/10 p-8 text-center">
                    <p className="text-sm text-charcoal/60">
                        {filter === 'upcoming' ? 'No upcoming events' : 'No past events'}
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {displayedRegistrations.map((registration) => (
                        <div
                            key={registration.id}
                            className="group rounded-2xl border border-charcoal/10 bg-white p-6 transition-all hover:shadow-lg hover:-translate-y-1"
                        >
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div className="flex-1">
                                    <div className="mb-2 flex items-start justify-between">
                                        <Link
                                            href={`/events/${registration.event.slug}`}
                                            className="font-heading text-lg font-bold text-charcoal hover:text-primary transition-colors"
                                        >
                                            {registration.event.title}
                                        </Link>
                                    </div>

                                    <div className="mb-3 flex flex-wrap items-center gap-3 text-sm text-charcoal/70">
                                        <span className="flex items-center gap-1.5">
                                            <Calendar className="h-4 w-4" />
                                            {formatDate(registration.event.startDate)}
                                        </span>
                                        {registration.event.city && (
                                            <span className="flex items-center gap-1.5">
                                                <MapPin className="h-4 w-4" />
                                                {registration.event.city}
                                            </span>
                                        )}
                                        {registration.registrationOption && (
                                            <span className="flex items-center gap-1.5">
                                                <Timer className="h-4 w-4" />
                                                {registration.registrationOption.name}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {getStatusBadge(registration.status)}
                                        <span className="text-xs text-charcoal/50">
                                            Registered on {formatDate(registration.createdAt)}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <Link
                                        href={`/events/${registration.event.slug}`}
                                        className="rounded-lg border border-charcoal/20 bg-white px-4 py-2 text-sm font-semibold text-charcoal transition-all hover:bg-light-grey"
                                    >
                                        View Event
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
