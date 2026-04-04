'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar,
    MapPin,
    Edit3,
    Trash2,
    Archive,
    Loader2,
    Users,
    AlertCircle,
    Search,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import { SPORT_LABELS, SPORT_COLOR_HEX } from '@/lib/events-constants';
import type { Sport } from '@/generated/client';

type EventStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

interface AdminEvent {
    id: string;
    slug: string;
    title: string;
    sport: Sport;
    status: EventStatus;
    startDate: string;
    city: string | null;
    location: string;
    featured: boolean;
    createdAt: string;
    deletedAt: string | null;
    organizerId: string | null;
    organizer: { name: string | null; email: string | null } | null;
    registrationMode: 'INTERNAL' | 'EXTERNAL';
    _count: { registrations: number };
    registrationTypes: { id: string; name: string; price: number }[];
}

const STATUS_CHIP: Record<EventStatus, { label: string; className: string }> = {
    DRAFT: {
        label: 'Draft',
        className: 'bg-amber-100 text-amber-800',
    },
    PUBLISHED: {
        label: 'Published',
        className: 'bg-emerald-100 text-emerald-800',
    },
    ARCHIVED: {
        label: 'Archived',
        className: 'bg-gray-100 text-gray-600',
    },
};

export function AdminEventsTab() {
    const [events, setEvents] = useState<AdminEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<EventStatus | 'ALL'>('ALL');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchEvents = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams({ page: String(page), limit: '20' });
            if (search) params.set('search', search);
            if (statusFilter !== 'ALL') params.set('status', statusFilter);
            const res = await fetch(`/api/admin/events?${params}`);
            if (!res.ok) throw new Error('Failed to fetch');
            const data = await res.json();
            setEvents(data.events);
            setTotalPages(data.pagination.totalPages);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [page, search, statusFilter]);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    async function handleAction(slug: string, action: 'archive' | 'delete') {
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

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-xl font-bold text-charcoal">All Events (Admin)</h2>
                    <p className="mt-0.5 text-sm text-charcoal/60">
                        Manage all events across the platform
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
                    <input
                        type="text"
                        placeholder="Search events..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        className="w-full rounded-xl border border-charcoal/10 bg-white py-2 pl-9 pr-3 text-sm text-charcoal outline-none transition-all focus:border-charcoal/30 focus:ring-2 focus:ring-charcoal/5"
                    />
                </div>
                <div className="flex gap-2">
                    {(['ALL', 'DRAFT', 'PUBLISHED', 'ARCHIVED'] as const).map((s) => (
                        <button
                            key={s}
                            onClick={() => {
                                setStatusFilter(s);
                                setPage(1);
                            }}
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${statusFilter === s
                                ? 'bg-charcoal text-white'
                                : 'bg-charcoal/5 text-charcoal/70 hover:bg-charcoal/10'
                                }`}
                        >
                            {s === 'ALL' ? 'All' : STATUS_CHIP[s].label}
                        </button>
                    ))}
                </div>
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

            {/* Table */}
            {!loading && !error && events.length > 0 && (
                <div className="mt-6 overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-charcoal/10 text-left text-xs font-semibold text-charcoal/60">
                                <th className="pb-3 pr-4">Event</th>
                                <th className="pb-3 pr-4">Status</th>
                                <th className="hidden pb-3 pr-4 md:table-cell">Organizer</th>
                                <th className="hidden pb-3 pr-4 sm:table-cell">Date</th>
                                <th className="hidden pb-3 pr-4 lg:table-cell">Regs</th>
                                <th className="pb-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence mode="popLayout">
                                {events.map((event, idx) => {
                                    const chip = STATUS_CHIP[event.status];
                                    const dateStr = new Date(event.startDate).toLocaleDateString('en-US', {
                                        day: 'numeric',
                                        month: 'short',
                                        year: '2-digit',
                                    });
                                    const orgDisplay =
                                        event.organizer?.name || event.organizer?.email || '—';

                                    return (
                                        <motion.tr
                                            key={event.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.15, delay: idx * 0.02 }}
                                            className="border-b border-charcoal/5 last:border-0"
                                        >
                                            <td className="py-3 pr-4">
                                                <Link
                                                    href={`/events/${event.slug}`}
                                                    className="font-medium text-charcoal hover:underline line-clamp-1"
                                                >
                                                    {event.title}
                                                </Link>
                                                {event.city && (
                                                    <span className="mt-0.5 flex items-center gap-1 text-xs text-charcoal/50">
                                                        <MapPin className="h-3 w-3" />
                                                        {event.city}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3 pr-4">
                                                <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${chip.className}`}>
                                                    {chip.label}
                                                </span>
                                                {event.deletedAt && (
                                                    <span className="ml-1 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-600">
                                                        DELETED
                                                    </span>
                                                )}
                                            </td>
                                            <td className="hidden py-3 pr-4 text-xs text-charcoal/60 md:table-cell">
                                                {orgDisplay}
                                            </td>
                                            <td className="hidden py-3 pr-4 text-xs text-charcoal/60 sm:table-cell">
                                                {dateStr}
                                            </td>
                                            <td className="hidden py-3 pr-4 lg:table-cell">
                                                <span className="flex items-center gap-1 text-xs text-charcoal/60">
                                                    <Users className="h-3.5 w-3.5" />
                                                    {event.registrationMode === 'EXTERNAL' ? (
                                                        <span className="text-[10px] font-bold text-charcoal/40 uppercase">External</span>
                                                    ) : (
                                                        event._count.registrations
                                                    )}
                                                </span>
                                            </td>
                                            <td className="py-3 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Link
                                                        href={`/events/${event.slug}/edit`}
                                                        className="rounded-md p-1.5 text-charcoal/60 transition-colors hover:bg-charcoal/5 hover:text-charcoal"
                                                        title="Edit"
                                                    >
                                                        <Edit3 className="h-4 w-4" />
                                                    </Link>
                                                    {event.status !== 'ARCHIVED' && (
                                                        <button
                                                            onClick={() => handleAction(event.slug, 'archive')}
                                                            disabled={!!actionLoading}
                                                            className="rounded-md p-1.5 text-charcoal/60 transition-colors hover:bg-charcoal/5 hover:text-charcoal disabled:opacity-50"
                                                            title="Archive"
                                                        >
                                                            {actionLoading === `${event.slug}-archive` ? (
                                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                            ) : (
                                                                <Archive className="h-4 w-4" />
                                                            )}
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleAction(event.slug, 'delete')}
                                                        disabled={!!actionLoading}
                                                        className="rounded-md p-1.5 text-red-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                                        title="Delete"
                                                    >
                                                        {actionLoading === `${event.slug}-delete` ? (
                                                            <Loader2 className="h-4 w-4 animate-spin" />
                                                        ) : (
                                                            <Trash2 className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    );
                                })}
                            </AnimatePresence>
                        </tbody>
                    </table>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="mt-4 flex items-center justify-center gap-3">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="rounded-lg border border-charcoal/10 p-2 text-charcoal/60 transition-colors hover:bg-charcoal/5 disabled:opacity-30"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <span className="text-sm text-charcoal/70">
                                Page {page} of {totalPages}
                            </span>
                            <button
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="rounded-lg border border-charcoal/10 p-2 text-charcoal/60 transition-colors hover:bg-charcoal/5 disabled:opacity-30"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    )}
                </div>
            )}

            {!loading && !error && events.length === 0 && (
                <div className="mt-12 text-center text-sm text-charcoal/50">No events found.</div>
            )}
        </div>
    );
}
