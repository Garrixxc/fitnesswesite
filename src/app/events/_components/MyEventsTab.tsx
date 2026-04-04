'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar,
    MapPin,
    Edit3,
    Trash2,
    Send,
    Archive,
    Plus,
    Loader2,
    Users,
    AlertCircle,
} from 'lucide-react';
import { SPORT_LABELS, SPORT_COLOR_HEX } from '@/lib/events-constants';
import type { Sport } from '@/generated/client';

type EventStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

interface MyEvent {
    id: string;
    slug: string;
    title: string;
    sport: Sport;
    status: EventStatus;
    startDate: string;
    city: string | null;
    location: string;
    coverImage: string | null;
    images: string[];
    createdAt: string;
    updatedAt: string;
    registrationMode: 'INTERNAL' | 'EXTERNAL';
    externalRegistrationUrl: string | null;
    registrationTypes: { id: string; name: string; price: number; distanceKm: number | null }[];
    _count: { registrations: number };
}

const STATUS_CHIP: Record<EventStatus, { label: string; className: string }> = {
    DRAFT: {
        label: 'Draft',
        className: 'bg-amber-100 text-amber-800 border border-amber-200',
    },
    PUBLISHED: {
        label: 'Published',
        className: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
    },
    ARCHIVED: {
        label: 'Archived',
        className: 'bg-gray-100 text-gray-600 border border-gray-200',
    },
};

export function MyEventsTab() {
    const [events, setEvents] = useState<MyEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [statusFilter, setStatusFilter] = useState<EventStatus | 'ALL'>('ALL');

    const fetchEvents = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const url = statusFilter === 'ALL' ? '/api/events/my' : `/api/events/my?status=${statusFilter}`;
            const res = await fetch(url);
            if (!res.ok) throw new Error('Failed to fetch');
            const data = await res.json();
            setEvents(data.events);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    async function handleAction(slug: string, action: 'publish' | 'archive' | 'delete') {
        if (action === 'delete' && !window.confirm('Are you sure you want to delete this event?')) return;

        setActionLoading(`${slug}-${action}`);
        try {
            const url =
                action === 'delete'
                    ? `/api/events/${slug}`
                    : `/api/events/${slug}/${action}`;
            const method = action === 'delete' ? 'DELETE' : 'PATCH';
            const res = await fetch(url, { method });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data?.error?.message ?? `Failed to ${action}`);
            }
            await fetchEvents();
        } catch (e: any) {
            alert(e.message);
        } finally {
            setActionLoading(null);
        }
    }

    const filtered = events;

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-xl font-bold text-charcoal">My Events</h2>
                    <p className="mt-0.5 text-sm text-charcoal/60">
                        Create, manage, and publish your events
                    </p>
                </div>
                <Link
                    href="/events/create"
                    className="inline-flex items-center gap-2 rounded-xl bg-charcoal px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-charcoal/90 hover:-translate-y-0.5"
                >
                    <Plus className="h-4 w-4" />
                    Create Event
                </Link>
            </div>

            {/* Status filter */}
            <div className="mt-5 flex gap-2">
                {(['ALL', 'DRAFT', 'PUBLISHED', 'ARCHIVED'] as const).map((s) => (
                    <button
                        key={s}
                        onClick={() => setStatusFilter(s)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${statusFilter === s
                            ? 'bg-charcoal text-white'
                            : 'bg-charcoal/5 text-charcoal/70 hover:bg-charcoal/10'
                            }`}
                    >
                        {s === 'ALL' ? 'All' : STATUS_CHIP[s].label}
                    </button>
                ))}
            </div>

            {/* Loading */}
            {loading && (
                <div className="mt-12 flex justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-charcoal/40" />
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="mt-8 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {error}
                </div>
            )}

            {/* Empty state */}
            {!loading && !error && filtered.length === 0 && (
                <div className="mt-12 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-charcoal/5">
                        <Calendar className="h-7 w-7 text-charcoal/30" />
                    </div>
                    <h3 className="text-lg font-semibold text-charcoal">No events yet</h3>
                    <p className="mt-1 text-sm text-charcoal/60">
                        Create your first event and start managing it here
                    </p>
                    <Link
                        href="/events/create"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-charcoal px-5 py-2.5 text-sm font-semibold text-white hover:bg-charcoal/90"
                    >
                        <Plus className="h-4 w-4" />
                        Create Event
                    </Link>
                </div>
            )}

            {/* Event cards */}
            {!loading && filtered.length > 0 && (
                <div className="mt-6 space-y-4">
                    <AnimatePresence mode="popLayout">
                        {filtered.map((event, idx) => {
                            const img = event.coverImage || event.images?.[0] || null;
                            const sportHex = SPORT_COLOR_HEX[event.sport] ?? '#64748b';
                            const dateStr = new Date(event.startDate).toLocaleDateString('en-US', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                            });
                            const chip = STATUS_CHIP[event.status];

                            return (
                                <motion.div
                                    key={event.id}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -12 }}
                                    transition={{ duration: 0.25, delay: idx * 0.04 }}
                                    className="group overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm transition-shadow hover:shadow-md"
                                >
                                    <div className="flex flex-col sm:flex-row">
                                        {/* Thumbnail */}
                                        <div className="relative h-40 w-full shrink-0 sm:h-auto sm:w-44">
                                            {img ? (
                                                <Image
                                                    src={img}
                                                    alt=""
                                                    fill
                                                    className="object-cover"
                                                    sizes="176px"
                                                />
                                            ) : (
                                                <div
                                                    className="flex h-full items-center justify-center text-3xl text-white"
                                                    style={{ backgroundColor: sportHex }}
                                                >
                                                    {event.sport === 'RUN' ? '🏃' : event.sport === 'CYCLING' ? '🚴' : event.sport === 'SWIM' ? '🏊' : event.sport === 'TREK' ? '🥾' : '🎯'}
                                                </div>
                                            )}
                                        </div>

                                        {/* Info */}
                                        <div className="flex flex-1 flex-col p-4 sm:p-5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${chip.className}`}>
                                                    {chip.label}
                                                </span>
                                                <span
                                                    className="rounded-full px-2 py-0.5 text-xs font-medium text-white"
                                                    style={{ backgroundColor: sportHex }}
                                                >
                                                    {SPORT_LABELS[event.sport]}
                                                </span>
                                            </div>

                                            <Link href={`/events/${event.slug}`} className="mt-2 block">
                                                <h3 className="text-base font-semibold text-charcoal hover:underline line-clamp-1">
                                                    {event.title}
                                                </h3>
                                            </Link>

                                            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-charcoal/60">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="h-3.5 w-3.5" />
                                                    {dateStr}
                                                </span>
                                                {event.city && (
                                                    <span className="flex items-center gap-1">
                                                        <MapPin className="h-3.5 w-3.5" />
                                                        {event.city}
                                                    </span>
                                                )}
                                                <span className="flex items-center gap-1">
                                                    <Users className="h-3.5 w-3.5" />
                                                    {event.registrationMode === 'EXTERNAL' ? 'External' : `${event._count.registrations} registered`}
                                                </span>
                                            </div>

                                            {/* Actions */}
                                            <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                                                <Link
                                                    href={`/events/${event.slug}/edit`}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-medium text-charcoal transition-colors hover:bg-charcoal/5"
                                                >
                                                    <Edit3 className="h-3.5 w-3.5" />
                                                    Edit
                                                </Link>

                                                {event.status === 'DRAFT' && (
                                                    <button
                                                        onClick={() => handleAction(event.slug, 'publish')}
                                                        disabled={actionLoading === `${event.slug}-publish`}
                                                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                                                    >
                                                        {actionLoading === `${event.slug}-publish` ? (
                                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                        ) : (
                                                            <Send className="h-3.5 w-3.5" />
                                                        )}
                                                        Publish
                                                    </button>
                                                )}

                                                {event.status === 'PUBLISHED' && (
                                                    <button
                                                        onClick={() => handleAction(event.slug, 'archive')}
                                                        disabled={actionLoading === `${event.slug}-archive`}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-medium text-charcoal/70 transition-colors hover:bg-charcoal/5 disabled:opacity-50"
                                                    >
                                                        {actionLoading === `${event.slug}-archive` ? (
                                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                        ) : (
                                                            <Archive className="h-3.5 w-3.5" />
                                                        )}
                                                        Archive
                                                    </button>
                                                )}

                                                <button
                                                    onClick={() => handleAction(event.slug, 'delete')}
                                                    disabled={!!actionLoading}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                                                >
                                                    {actionLoading === `${event.slug}-delete` ? (
                                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                    ) : (
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    )}
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
