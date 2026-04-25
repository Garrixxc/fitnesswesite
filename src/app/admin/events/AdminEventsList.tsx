'use client';

import { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    Calendar, Plus, Pencil, Search, Trash2, Zap, Loader2,
    CheckSquare, Square, MinusSquare, Send, Archive, FileText, X, AlertTriangle,
} from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { DeleteButton } from '@/components/admin/DeleteButton';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { Toast } from '@/components/admin/Toast';
import { SPORT_LABELS } from '@/lib/events-constants';
import type { Sport } from '@/generated/client';
import { useRequirePhoneVerified } from '@/hooks/useRequirePhoneVerified';

// ─── Types ────────────────────────────────────────────────────────────────────

type EventStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

type EventRow = {
    id: string;
    slug: string;
    title: string;
    sport: Sport;
    startDate: string | Date;
    location: string;
    city: string | null;
    status: EventStatus;
    deletedAt: string | Date | null;
    featured: boolean;
    registrationMode: 'INTERNAL' | 'EXTERNAL';
    description: string | null;
    source: string;
    coverImage: string | null;
    externalRegistrationUrl: string | null;
    _count: { registrations: number; registrationTypes: number };
};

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

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminEventsList({ events }: { events: EventRow[] }) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<EventStatus | 'ALL'>('ALL');
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [pendingAction, setPendingAction] = useState<BulkAction | null>(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [toast, setToast] = useState<ToastState | null>(null);
    const [skippedDetails, setSkippedDetails] = useState<SkippedEvent[] | null>(null);
    const [smartPublishPreview, setSmartPublishPreview] = useState<{ eligible: Array<{ id: string; title: string }>; count: number } | null>(null);
    const [smartLoading, setSmartLoading] = useState(false);
    const router = useRouter();
    const { requirePhone, PhoneVerificationUI } = useRequirePhoneVerified();

    // Session-level "don't ask again" flags
    const skipConfirmRef = useRef<Set<BulkAction>>(new Set());

    // ── Filtering ──────────────────────────────────────────────────────────

    const filtered = events.filter((e) => {
        if (statusFilter !== 'ALL' && e.status !== statusFilter) return false;
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
            e.title.toLowerCase().includes(q) ||
            (e.location && e.location.toLowerCase().includes(q)) ||
            (e.city && e.city.toLowerCase().includes(q))
        );
    });

    const filteredIds = new Set(filtered.map(e => e.id));

    // ── Selection ──────────────────────────────────────────────────────────

    const visibleSelectedCount = [...selectedIds].filter(id => filteredIds.has(id)).length;
    const allVisibleSelected = filtered.length > 0 && filtered.every(e => selectedIds.has(e.id));
    const someVisibleSelected = filtered.some(e => selectedIds.has(e.id));

    const toggleSelectAll = () => {
        const next = new Set(selectedIds);
        if (allVisibleSelected) {
            // Deselect all visible
            for (const e of filtered) next.delete(e.id);
        } else {
            // Select all visible
            for (const e of filtered) next.add(e.id);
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

    // ── Bulk actions ───────────────────────────────────────────────────────

    const actionLabels: Record<BulkAction, string> = {
        publish: 'Publish',
        archive: 'Archive',
        draft: 'Move to Draft',
        delete: 'Delete',
    };

    // Count manual events in current selection (for delete warning)
    const manualEventsInSelection = [...selectedIds].filter(id => {
        const ev = events.find(e => e.id === id);
        return ev && ev.source !== 'scraped';
    }).length;

    const triggerAction = (action: BulkAction) => {
        // Delete always requires confirmation
        if (action === 'delete' || !skipConfirmRef.current.has(action)) {
            setPendingAction(action);
        } else {
            executeAction(action);
        }
    };

    // ── Smart Publish ──────────────────────────────────────────────────────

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
        setActionLoading(true);
        try {
            const res = await fetch('/api/admin/events/bulk/smart-publish', { method: 'POST' });
            const data = await res.json();
            if (res.ok) {
                const msg = `Smart-published ${data.count} event${data.count !== 1 ? 's' : ''}`;
                setToast({
                    message: msg,
                    variant: data.skipped?.length > 0 ? 'warning' : 'success',
                    action: data.skipped?.length > 0
                        ? { label: 'See details', onClick: () => setSkippedDetails(data.skipped) }
                        : undefined,
                });
                router.refresh();
            } else {
                setToast({ message: data.error?.message || 'Smart publish failed', variant: 'error' });
            }
        } catch {
            setToast({ message: 'Smart publish failed', variant: 'error' });
        } finally {
            setActionLoading(false);
        }
    };

    const executeAction = useCallback(async (action: BulkAction) => {
        setPendingAction(null);
        setActionLoading(true);
        const ids = [...selectedIds];

        try {
            const res = await fetch(`/api/admin/events/bulk/${action}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ eventIds: ids }),
            });

            const data = await res.json();

            if (!res.ok) {
                // Delete safety gate failure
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

            // Build toast message
            const verb = action === 'publish' ? 'Published' : action === 'archive' ? 'Archived' : action === 'draft' ? 'Moved to draft' : 'Deleted';
            let msg = `${verb} ${succeeded.length} event${succeeded.length !== 1 ? 's' : ''}`;
            if (skipped.length > 0) {
                msg += `. ${skipped.length} skipped`;
            }

            setToast({
                message: msg,
                variant: skipped.length > 0 ? 'warning' : 'success',
                action: skipped.length > 0
                    ? { label: 'See details', onClick: () => setSkippedDetails(skipped) }
                    : undefined,
            });

            clearSelection();
            router.refresh();
        } catch {
            setToast({ message: `Failed to ${action}`, variant: 'error' });
        } finally {
            setActionLoading(false);
        }
    }, [selectedIds, router]);

    // ── Render ──────────────────────────────────────────────────────────────

    const headerCheckIcon = allVisibleSelected
        ? <CheckSquare className="h-4 w-4" />
        : someVisibleSelected
            ? <MinusSquare className="h-4 w-4" />
            : <Square className="h-4 w-4" />;

    return (
        <>
            {PhoneVerificationUI}
            <AdminHeader title="Events" description="Create and manage events across the platform" />

            <div className="space-y-6 bg-light-grey-alt p-6 md:p-8">
                {/* Toolbar */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3 flex-1">
                        <div className="relative flex-1 sm:max-w-xs">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/50" />
                            <input
                                type="text"
                                placeholder="Search by title, location, city..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded-xl border border-charcoal/10 bg-white py-2.5 pl-10 pr-4 text-charcoal placeholder:text-charcoal/50 outline-none focus:border-charcoal/30"
                            />
                        </div>
                        {/* Status filter pills */}
                        <div className="hidden sm:flex gap-1">
                            {(['ALL', 'DRAFT', 'PUBLISHED', 'ARCHIVED'] as const).map(s => (
                                <button
                                    key={s}
                                    onClick={() => setStatusFilter(s)}
                                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                                        statusFilter === s
                                            ? 'bg-charcoal text-white'
                                            : 'bg-charcoal/5 text-charcoal/70 hover:bg-charcoal/10'
                                    }`}
                                >
                                    {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
                                </button>
                            ))}
                        </div>
                    </div>
                    <button
                        onClick={() => requirePhone(() => router.push('/events/create'))}
                        className="btn-primary-ac inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm"
                    >
                        <Plus className="h-5 w-5" />
                        New Event
                    </button>
                </div>

                {/* Selection info + count */}
                <div className="flex items-center justify-between">
                    <p className="text-sm text-charcoal/70">
                        {filtered.length} {filtered.length === 1 ? 'event' : 'events'}
                        {search.trim() ? ` matching "${search}"` : ''}
                    </p>
                    {selectedIds.size > 0 && (
                        <div className="flex items-center gap-3 text-sm">
                            <span className="font-medium text-charcoal">
                                {selectedIds.size} selected
                                {selectedIds.size !== visibleSelectedCount && (
                                    <span className="text-charcoal/50 ml-1">
                                        ({visibleSelectedCount} visible)
                                    </span>
                                )}
                            </span>
                            <button
                                onClick={clearSelection}
                                className="text-charcoal/60 underline hover:text-charcoal transition-colors"
                            >
                                Clear selection
                            </button>
                        </div>
                    )}
                </div>

                {/* Smart publish button (only when no selection) */}
                {selectedIds.size === 0 && (
                    <button
                        onClick={handleSmartPublishPreview}
                        disabled={smartLoading || actionLoading}
                        className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-50"
                    >
                        {smartLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
                        Smart Publish
                    </button>
                )}

                {/* Bulk action bar */}
                {selectedIds.size > 0 && (
                    <div className="sticky top-16 z-20 flex items-center justify-between rounded-2xl border border-charcoal/10 bg-white px-5 py-3 shadow-lg">
                        <span className="text-sm font-semibold text-charcoal">
                            {selectedIds.size} event{selectedIds.size !== 1 ? 's' : ''} selected
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => triggerAction('publish')}
                                disabled={actionLoading}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-50"
                            >
                                <Send className="h-3.5 w-3.5" />
                                Publish
                            </button>
                            <button
                                onClick={() => triggerAction('archive')}
                                disabled={actionLoading}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-100 disabled:opacity-50"
                            >
                                <Archive className="h-3.5 w-3.5" />
                                Archive
                            </button>
                            <button
                                onClick={() => triggerAction('draft')}
                                disabled={actionLoading}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-100 disabled:opacity-50"
                            >
                                <FileText className="h-3.5 w-3.5" />
                                Move to Draft
                            </button>
                            <div className="mx-1 h-6 w-px bg-charcoal/10" />
                            <button
                                onClick={() => triggerAction('delete')}
                                disabled={actionLoading}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                            </button>
                        </div>
                    </div>
                )}

                {/* Table */}
                {filtered.length === 0 ? (
                    <div className="flex min-h-[360px] flex-col items-center justify-center rounded-3xl border border-charcoal/10 bg-white p-12 text-center shadow-sm">
                        <Calendar className="h-14 w-14 text-charcoal/40" />
                        <h3 className="mt-4 text-lg font-semibold text-charcoal">
                            {events.length === 0 ? 'No events yet' : 'No matches'}
                        </h3>
                        <p className="mt-2 text-sm text-charcoal/70">
                            {events.length === 0 ? 'Create an event to see it here' : 'Try a different search or filter'}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-3xl border border-charcoal/10 bg-white shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-charcoal/10 bg-light-grey/50">
                                        <th className="w-10 px-4 py-4">
                                            <button
                                                onClick={toggleSelectAll}
                                                className="text-charcoal/60 transition-colors hover:text-charcoal"
                                                title={allVisibleSelected ? 'Deselect all' : 'Select all on this page'}
                                            >
                                                {headerCheckIcon}
                                            </button>
                                        </th>
                                        <th className="px-4 py-4 font-semibold text-charcoal">Event</th>
                                        <th className="px-4 py-4 font-semibold text-charcoal">Sport</th>
                                        <th className="px-4 py-4 font-semibold text-charcoal">Date</th>
                                        <th className="px-4 py-4 font-semibold text-charcoal">Regs</th>
                                        <th className="px-4 py-4 font-semibold text-charcoal">Status</th>
                                        <th className="w-0 px-4 py-4" />
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((event) => {
                                        const isSelected = selectedIds.has(event.id);
                                        return (
                                            <tr
                                                key={event.id}
                                                className={`border-b border-charcoal/5 transition-colors hover:bg-light-grey/30 ${
                                                    event.deletedAt ? 'opacity-50 grayscale' : ''
                                                } ${isSelected ? 'bg-charcoal/[0.03]' : ''}`}
                                            >
                                                <td className="px-4 py-4">
                                                    <button
                                                        onClick={() => toggleSelect(event.id)}
                                                        className="text-charcoal/60 transition-colors hover:text-charcoal"
                                                    >
                                                        {isSelected
                                                            ? <CheckSquare className="h-4 w-4 text-charcoal" />
                                                            : <Square className="h-4 w-4" />
                                                        }
                                                    </button>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <Link
                                                        href={`/events/${event.slug}`}
                                                        className="font-semibold text-charcoal hover:underline line-clamp-1"
                                                    >
                                                        {event.title}
                                                    </Link>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        {event.deletedAt && (
                                                            <span className="text-[10px] font-black text-red-600 uppercase">Deleted</span>
                                                        )}
                                                        {event.source === 'scraped' && (
                                                            <span className="text-[10px] font-bold text-charcoal/30 uppercase">Scraped</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 text-charcoal/80 whitespace-nowrap">
                                                    {SPORT_LABELS[event.sport]}
                                                </td>
                                                <td className="px-4 py-4 text-charcoal/80 whitespace-nowrap">
                                                    {new Date(event.startDate).toLocaleDateString('en-IN', {
                                                        day: 'numeric',
                                                        month: 'short',
                                                        year: '2-digit',
                                                    })}
                                                </td>
                                                <td className="px-4 py-4 text-charcoal/80 text-center">
                                                    {event.registrationMode === 'EXTERNAL' ? (
                                                        <span className="text-[10px] font-bold text-charcoal/30 uppercase tracking-tight">Ext</span>
                                                    ) : (
                                                        event._count.registrations
                                                    )}
                                                </td>
                                                <td className="px-4 py-4">
                                                    <span
                                                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase transition-colors ${
                                                            event.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-800' :
                                                            event.status === 'DRAFT' ? 'bg-amber-100 text-amber-800' :
                                                            'bg-charcoal/10 text-charcoal/60'
                                                        }`}
                                                    >
                                                        {event.status}
                                                    </span>
                                                    {event.featured && (
                                                        <span className="ml-1.5 inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-primary">
                                                            ★
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-4">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => requirePhone(() => router.push(`/events/${event.slug}/edit`))}
                                                            className="rounded-lg border border-charcoal/15 p-2 text-charcoal transition-colors hover:bg-light-grey"
                                                            title="Edit"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </button>
                                                        <DeleteButton
                                                            id={event.id}
                                                            endpoint="/api/admin/events"
                                                            itemName={event.title}
                                                        />
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Confirmation modal */}
            {pendingAction && (
                <ConfirmModal
                    title={`${actionLabels[pendingAction]} ${selectedIds.size} event${selectedIds.size !== 1 ? 's' : ''}?`}
                    message={
                        pendingAction === 'delete'
                            ? `This will permanently delete ${selectedIds.size} event(s). Only DRAFT scraped events can be deleted. This cannot be undone.${manualEventsInSelection > 0 ? `\n\n⚠️ ${manualEventsInSelection} manual event(s) in selection will cause the entire batch to be rejected.` : ''}`
                            : pendingAction === 'publish'
                                ? `${selectedIds.size} event(s) will be validated and published. Events missing required fields will be skipped.`
                                : `${selectedIds.size} event(s) will be ${pendingAction === 'archive' ? 'archived' : 'moved to draft'}.`
                    }
                    confirmLabel={actionLabels[pendingAction]}
                    confirmVariant={pendingAction === 'delete' ? 'danger' : 'primary'}
                    showDontAskAgain={pendingAction !== 'delete'}
                    loading={actionLoading}
                    onConfirm={() => executeAction(pendingAction)}
                    onCancel={() => setPendingAction(null)}
                    onDontAskAgainChange={(checked) => {
                        if (pendingAction && pendingAction !== 'delete') {
                            if (checked) skipConfirmRef.current.add(pendingAction);
                            else skipConfirmRef.current.delete(pendingAction);
                        }
                    }}
                />
            )}

            {/* Smart publish preview modal */}
            {smartPublishPreview && (
                <ConfirmModal
                    title={`Smart Publish ${smartPublishPreview.count} event${smartPublishPreview.count !== 1 ? 's' : ''}?`}
                    message={smartPublishPreview.count === 0
                        ? 'No events are eligible for smart publish right now. Events must be from a trusted scraper, have S3 cover images, and start dates 14-365 days out.'
                        : `This will publish ${smartPublishPreview.count} event(s) from trusted scrapers that pass all validation checks. This is a single transaction.`
                    }
                    confirmLabel={smartPublishPreview.count > 0 ? `Publish ${smartPublishPreview.count}` : 'OK'}
                    confirmVariant="primary"
                    loading={actionLoading}
                    onConfirm={smartPublishPreview.count > 0 ? executeSmartPublish : () => setSmartPublishPreview(null)}
                    onCancel={() => setSmartPublishPreview(null)}
                />
            )}

            {/* Skipped details modal */}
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

            {/* Toast */}
            {toast && (
                <Toast
                    message={toast.message}
                    variant={toast.variant}
                    action={toast.action}
                    onClose={() => setToast(null)}
                />
            )}
        </>
    );
}
