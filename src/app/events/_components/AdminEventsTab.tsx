'use client';

import { useCallback, useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
    CheckSquare,
    Square,
    MinusSquare,
    Send,
    FileText,
    AlertTriangle,
    Zap,
    X,
} from 'lucide-react';
import { SPORT_LABELS } from '@/lib/events-constants';
import type { Sport } from '@/generated/client';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { Toast } from '@/components/admin/Toast';
import { DeleteButton } from '@/components/admin/DeleteButton';
import { useRequirePhoneVerified } from '@/hooks/useRequirePhoneVerified';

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
    source: string;
    organizer: { name: string | null; email: string | null } | null;
    registrationMode: 'INTERNAL' | 'EXTERNAL';
    _count: { registrations: number };
    registrationTypes: { id: string; name: string; price: number }[];
}

type BulkAction = 'publish' | 'archive' | 'draft' | 'delete';

interface SkippedEvent {
    id: string;
    title: string;
    reason: string;
}

interface ToastState {
    message: string;
    variant: 'success' | 'error' | 'warning' | 'info';
    action?: { label: string; onClick: () => void };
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
    const [bulkLoading, setBulkLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<EventStatus | 'ALL'>('ALL');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    // Selection state
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [pendingAction, setPendingAction] = useState<BulkAction | null>(null);
    const [toast, setToast] = useState<ToastState | null>(null);
    const [skippedDetails, setSkippedDetails] = useState<SkippedEvent[] | null>(null);
    const [smartPublishPreview, setSmartPublishPreview] = useState<{ eligible: Array<{ id: string; title: string }>; count: number } | null>(null);
    const [smartLoading, setSmartLoading] = useState(false);

    const router = useRouter();
    const { requirePhone, PhoneVerificationUI } = useRequirePhoneVerified();
    const skipConfirmRef = useRef<Set<BulkAction>>(new Set());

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

    // ── Selection Logic ──────────────────────────────────────────────────

    const allOnPageSelected = events.length > 0 && events.every(e => selectedIds.has(e.id));
    const someOnPageSelected = events.some(e => selectedIds.has(e.id));

    const toggleSelectAll = () => {
        const next = new Set(selectedIds);
        if (allOnPageSelected) {
            events.forEach(e => next.delete(e.id));
        } else {
            events.forEach(e => next.add(e.id));
        }
        setSelectedIds(next);
    };

    const toggleSelect = (id: string) => {
        const next = new Set(selectedIds);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setSelectedIds(next);
    };

    const clearSelection = () => setSelectedIds(new Set());

    const manualEventsInSelection = [...selectedIds].filter(id => {
        const ev = events.find(e => e.id === id);
        return ev && ev.source !== 'scraped';
    }).length;

    // ── Action Handlers ──────────────────────────────────────────────────

    async function handleSingleAction(slug: string, action: 'archive' | 'delete') {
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

    const triggerBulkAction = (action: BulkAction) => {
        if (action === 'delete' || !skipConfirmRef.current.has(action)) {
            setPendingAction(action);
        } else {
            executeBulkAction(action);
        }
    };

    const executeBulkAction = useCallback(async (action: BulkAction) => {
        setPendingAction(null);
        setBulkLoading(true);
        const ids = [...selectedIds];

        try {
            const res = await fetch(`/api/admin/events/bulk/${action}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ eventIds: ids }),
            });

            const data = await res.json();

            if (!res.ok) {
                if (data.error?.violations) {
                    setSkippedDetails(data.error.violations);
                    setToast({
                        message: data.error.message,
                        variant: 'error',
                        action: { label: 'See details', onClick: () => setSkippedDetails(data.error.violations) },
                    });
                } else {
                    setToast({
                        message: data.error?.message || `Failed to ${action}`,
                        variant: 'error',
                    });
                }
                return;
            }

            const { succeeded, skipped } = data as {
                succeeded: string[];
                skipped: SkippedEvent[];
            };

            const verb = action === 'publish' ? 'Published' : action === 'archive' ? 'Archived' : action === 'draft' ? 'Moved to draft' : 'Deleted';
            let msg = `${verb} ${succeeded.length} event${succeeded.length !== 1 ? 's' : ''}`;
            if (skipped.length > 0) msg += `. ${skipped.length} skipped`;

            setToast({
                message: msg,
                variant: skipped.length > 0 ? 'warning' : 'success',
                action: skipped.length > 0
                    ? { label: 'See details', onClick: () => setSkippedDetails(skipped) }
                    : undefined,
            });

            clearSelection();
            fetchEvents();
        } catch {
            setToast({ message: `Failed to ${action}`, variant: 'error' });
        } finally {
            setBulkLoading(false);
        }
    }, [selectedIds, fetchEvents]);

    const handleSmartPublishPreview = async () => {
        setSmartLoading(true);
        try {
            const res = await fetch('/api/admin/events/bulk/smart-publish');
            const data = await res.json();
            if (res.ok) {
                setSmartPublishPreview(data);
            } else {
                setToast({ message: data.error?.message || 'Failed to preview', variant: 'error' });
            }
        } catch {
            setToast({ message: 'Failed to preview smart publish', variant: 'error' });
        } finally {
            setSmartLoading(false);
        }
    };

    const executeSmartPublish = async () => {
        setSmartPublishPreview(null);
        setBulkLoading(true);
        try {
            const res = await fetch('/api/admin/events/bulk/smart-publish', { method: 'POST' });
            const data = await res.json();
            if (res.ok) {
                setToast({
                    message: `Smart-published ${data.count} events`,
                    variant: data.skipped?.length > 0 ? 'warning' : 'success',
                    action: data.skipped?.length > 0
                        ? { label: 'See details', onClick: () => setSkippedDetails(data.skipped) }
                        : undefined,
                });
                fetchEvents();
            } else {
                setToast({ message: data.error?.message || 'Smart publish failed', variant: 'error' });
            }
        } catch {
            setToast({ message: 'Smart publish failed', variant: 'error' });
        } finally {
            setBulkLoading(false);
        }
    };

    const actionLabels: Record<BulkAction, string> = {
        publish: 'Publish',
        archive: 'Archive',
        draft: 'Move to Draft',
        delete: 'Delete',
    };

    return (
        <div>
            {PhoneVerificationUI}
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-xl font-bold text-charcoal">All Events (Admin)</h2>
                    <p className="mt-0.5 text-sm text-charcoal/60">
                        Manage all events across the platform
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {selectedIds.size === 0 && (
                        <button
                            onClick={handleSmartPublishPreview}
                            disabled={smartLoading || bulkLoading}
                            className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-50"
                        >
                            {smartLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
                            Smart Publish
                        </button>
                    )}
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

            {/* Selection info */}
            {selectedIds.size > 0 && (
                <div className="mt-4 flex items-center justify-between rounded-xl bg-charcoal/5 px-4 py-2 text-sm">
                    <span className="font-medium text-charcoal">
                        {selectedIds.size} event{selectedIds.size !== 1 ? 's' : ''} selected
                    </span>
                    <button
                        onClick={clearSelection}
                        className="text-charcoal/60 underline hover:text-charcoal transition-colors"
                    >
                        Clear selection
                    </button>
                </div>
            )}

            {/* Bulk action bar (Sticky) */}
            {selectedIds.size > 0 && (
                <div className="sticky top-4 z-20 mt-4 flex items-center justify-between rounded-2xl border border-charcoal/10 bg-white px-5 py-3 shadow-lg">
                    <span className="hidden text-sm font-semibold text-charcoal sm:inline">
                        {selectedIds.size} selected
                    </span>
                    <div className="flex flex-1 items-center justify-end gap-2 sm:flex-initial">
                        <button
                            onClick={() => triggerBulkAction('publish')}
                            disabled={bulkLoading}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-50"
                        >
                            <Send className="h-3.5 w-3.5" />
                            Publish
                        </button>
                        <button
                            onClick={() => triggerBulkAction('archive')}
                            disabled={bulkLoading}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-100 disabled:opacity-50"
                        >
                            <Archive className="h-3.5 w-3.5" />
                            Archive
                        </button>
                        <button
                            onClick={() => triggerBulkAction('draft')}
                            disabled={bulkLoading}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-100 disabled:opacity-50"
                        >
                            <FileText className="h-3.5 w-3.5" />
                            Draft
                        </button>
                        <div className="mx-1 h-6 w-px bg-charcoal/10" />
                        <button
                            onClick={() => triggerBulkAction('delete')}
                            disabled={bulkLoading}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                        </button>
                    </div>
                </div>
            )}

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
                                <th className="pb-3 pr-4 w-10">
                                    <button
                                        onClick={toggleSelectAll}
                                        className="text-charcoal/40 transition-colors hover:text-charcoal"
                                        title={allOnPageSelected ? 'Deselect all on page' : 'Select all on page'}
                                    >
                                        {allOnPageSelected ? <CheckSquare className="h-4 w-4" /> : someOnPageSelected ? <MinusSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
                                    </button>
                                </th>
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
                                    const isSelected = selectedIds.has(event.id);

                                    return (
                                        <motion.tr
                                            key={event.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.15, delay: idx * 0.02 }}
                                            className={`border-b border-charcoal/5 last:border-0 transition-colors ${isSelected ? 'bg-charcoal/[0.03]' : ''} ${event.deletedAt ? 'opacity-50 grayscale' : ''}`}
                                        >
                                            <td className="py-3 pr-4">
                                                <button
                                                    onClick={() => toggleSelect(event.id)}
                                                    className="text-charcoal/40 transition-colors hover:text-charcoal"
                                                >
                                                    {isSelected ? <CheckSquare className="h-4 w-4 text-charcoal" /> : <Square className="h-4 w-4" />}
                                                </button>
                                            </td>
                                            <td className="py-3 pr-4">
                                                <Link
                                                    href={`/events/${event.slug}`}
                                                    className="font-medium text-charcoal hover:underline line-clamp-1"
                                                >
                                                    {event.title}
                                                </Link>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    {event.city && (
                                                        <span className="flex items-center gap-1 text-xs text-charcoal/50">
                                                            <MapPin className="h-3 w-3" />
                                                            {event.city}
                                                        </span>
                                                    )}
                                                    {event.source === 'scraped' && (
                                                        <span className="text-[10px] font-bold text-charcoal/30 uppercase tracking-wider">Scraped</span>
                                                    )}
                                                </div>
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
                                                            onClick={() => handleSingleAction(event.slug, 'archive')}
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
                                                    <DeleteButton
                                                        id={event.id}
                                                        endpoint="/api/admin/events"
                                                        itemName={event.title}
                                                    />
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

            {/* Modals & Feedback */}

            {pendingAction && (
                <ConfirmModal
                    title={`${actionLabels[pendingAction]} ${selectedIds.size} events?`}
                    message={
                        pendingAction === 'delete'
                            ? `This will permanently delete ${selectedIds.size} events. Only DRAFT scraped events can be deleted. This cannot be undone.${manualEventsInSelection > 0 ? `\n\n⚠️ ${manualEventsInSelection} manual events in selection will cause the entire batch to be rejected.` : ''}`
                            : pendingAction === 'publish'
                                ? `${selectedIds.size} events will be validated and published. Events missing required fields will be skipped.`
                                : `${selectedIds.size} events will be ${pendingAction === 'archive' ? 'archived' : 'moved to draft'}.`
                    }
                    confirmLabel={actionLabels[pendingAction]}
                    confirmVariant={pendingAction === 'delete' ? 'danger' : 'primary'}
                    showDontAskAgain={pendingAction !== 'delete'}
                    loading={bulkLoading}
                    onConfirm={() => executeBulkAction(pendingAction)}
                    onCancel={() => setPendingAction(null)}
                    onDontAskAgainChange={(checked) => {
                        if (pendingAction && pendingAction !== 'delete') {
                            if (checked) skipConfirmRef.current.add(pendingAction);
                            else skipConfirmRef.current.delete(pendingAction);
                        }
                    }}
                />
            )}

            {smartPublishPreview && (
                <ConfirmModal
                    title={`Smart Publish ${smartPublishPreview.count} events?`}
                    message={smartPublishPreview.count === 0
                        ? 'No events are eligible for smart publish right now. Criteria: trusted scraper (Procam), cover on S3, date 14-365 days out.'
                        : `This will publish ${smartPublishPreview.count} events from trusted scrapers that pass all validation checks.`
                    }
                    confirmLabel={smartPublishPreview.count > 0 ? `Publish ${smartPublishPreview.count}` : 'OK'}
                    confirmVariant="primary"
                    loading={bulkLoading}
                    onConfirm={smartPublishPreview.count > 0 ? executeSmartPublish : () => setSmartPublishPreview(null)}
                    onCancel={() => setSmartPublishPreview(null)}
                />
            )}

            {skippedDetails && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/20 backdrop-blur-sm">
                    <div className="w-full max-w-lg rounded-2xl border border-charcoal/10 bg-white p-6 shadow-xl max-h-[80vh] flex flex-col">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5 text-amber-600" />
                                <h3 className="font-heading text-lg font-bold text-charcoal">
                                    Skipped Events ({skippedDetails.length})
                                </h3>
                            </div>
                            <button onClick={() => setSkippedDetails(null)} className="rounded-lg p-1 text-charcoal/40 hover:text-charcoal">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="overflow-y-auto flex-1 divide-y divide-charcoal/5">
                            {skippedDetails.map((s, i) => (
                                <div key={i} className="py-3">
                                    <p className="text-sm font-semibold text-charcoal">{s.title}</p>
                                    <p className="mt-0.5 text-xs text-charcoal/60">{s.reason}</p>
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={() => setSkippedDetails(null)}
                            className="mt-4 w-full rounded-xl border border-charcoal/20 bg-white px-4 py-2.5 font-medium text-charcoal transition-colors hover:bg-light-grey"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {toast && (
                <Toast
                    message={toast.message}
                    variant={toast.variant}
                    action={toast.action}
                    onClose={() => setToast(null)}
                />
            )}
        </div>
    );
}
