'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Clock, CheckCircle, XCircle, Inbox } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';

// ─── Types ────────────────────────────────────────────────────────────────────

interface PendingChangeRow {
    id: string;
    scraper: string;
    field: string;
    oldValue: unknown;
    newValue: unknown;
    status: string;
    detectedAt: string;
    event: { id: string; title: string; slug: string };
    run: { id: string; source: string; startedAt: string };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function PendingChangesList({ changes }: { changes: PendingChangeRow[] }) {
    const router = useRouter();
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    const handleAction = async (id: string, action: 'approve' | 'reject') => {
        setActionLoading(id);
        try {
            const res = await fetch(`/api/admin/pending-changes/${id}/${action}`, { method: 'POST' });
            if (res.ok) {
                router.refresh();
            } else {
                const data = await res.json();
                alert(data.error?.message || `Failed to ${action}`);
            }
        } catch {
            alert(`Failed to ${action}`);
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <>
            <AdminHeader
                title="Pending Changes"
                description="Review field changes detected by scrapers before applying"
            />

            <div className="space-y-6 p-6 md:p-8">
                <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-amber-600" />
                    <p className="text-sm text-charcoal/70">
                        {changes.length} pending {changes.length === 1 ? 'change' : 'changes'} awaiting review
                    </p>
                </div>

                {changes.length === 0 ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-charcoal/10 bg-white p-12 text-center shadow-sm">
                        <Inbox className="h-14 w-14 text-charcoal/30" />
                        <h3 className="mt-4 text-lg font-semibold text-charcoal">All clear!</h3>
                        <p className="mt-2 text-sm text-charcoal/70">No pending changes to review</p>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-3xl border border-charcoal/10 bg-white shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-charcoal/10 bg-light-grey/50">
                                        <th className="px-5 py-3.5 font-semibold text-charcoal">Event</th>
                                        <th className="px-5 py-3.5 font-semibold text-charcoal">Scraper</th>
                                        <th className="px-5 py-3.5 font-semibold text-charcoal">Field</th>
                                        <th className="px-5 py-3.5 font-semibold text-charcoal">Old → New</th>
                                        <th className="px-5 py-3.5 font-semibold text-charcoal">Detected</th>
                                        <th className="w-0 px-5 py-3.5" />
                                    </tr>
                                </thead>
                                <tbody>
                                    {changes.map(pc => (
                                        <tr
                                            key={pc.id}
                                            className="border-b border-charcoal/5 transition-colors hover:bg-light-grey/30"
                                        >
                                            <td className="px-5 py-3.5">
                                                <Link
                                                    href={`/admin/events/${pc.event.id}/edit`}
                                                    className="font-semibold text-charcoal hover:underline line-clamp-1"
                                                >
                                                    {pc.event.title}
                                                </Link>
                                            </td>
                                            <td className="px-5 py-3.5 whitespace-nowrap text-charcoal/80">
                                                {pc.scraper}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <span className="rounded bg-charcoal/5 px-2 py-0.5 text-xs font-mono text-charcoal/70">
                                                    {pc.field}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-2 text-xs">
                                                    <span className="text-red-600 line-through max-w-[160px] truncate" title={String(pc.oldValue)}>
                                                        {formatValue(pc.oldValue)}
                                                    </span>
                                                    <span className="text-charcoal/40">→</span>
                                                    <span className="text-emerald-700 font-medium max-w-[160px] truncate" title={String(pc.newValue)}>
                                                        {formatValue(pc.newValue)}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 whitespace-nowrap text-charcoal/70 text-xs">
                                                {timeAgo(pc.detectedAt)}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleAction(pc.id, 'approve')}
                                                        disabled={actionLoading === pc.id}
                                                        className="flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-50"
                                                        title="Approve this change"
                                                    >
                                                        <CheckCircle className="h-3.5 w-3.5" />
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleAction(pc.id, 'reject')}
                                                        disabled={actionLoading === pc.id}
                                                        className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
                                                        title="Reject this change"
                                                    >
                                                        <XCircle className="h-3.5 w-3.5" />
                                                        Reject
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatValue(val: unknown): string {
    if (val === null || val === undefined) return '(null)';
    if (typeof val === 'string') {
        const d = new Date(val);
        if (!isNaN(d.getTime()) && val.includes('T')) {
            return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
        }
        return val;
    }
    return JSON.stringify(val);
}

function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60_000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
}
