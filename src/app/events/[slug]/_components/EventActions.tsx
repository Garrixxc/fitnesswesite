'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Edit3, Trash2, Send, Archive, Loader2, AlertCircle, Users } from 'lucide-react';

interface EventActionsProps {
    slug: string;
    status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    registrationMode?: 'INTERNAL' | 'EXTERNAL';
}

export function EventActions({ slug, status, registrationMode = 'INTERNAL' }: EventActionsProps) {
    const [loading, setLoading] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    async function handleAction(action: 'publish' | 'archive' | 'delete') {
        if (action === 'delete' && !window.confirm('Are you sure you want to delete this event?')) return;

        setLoading(action);
        setError(null);
        try {
            const url = action === 'delete' ? `/api/events/${slug}` : `/api/events/${slug}/${action}`;
            const method = action === 'delete' ? 'DELETE' : 'PATCH';

            const res = await fetch(url, { method });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error?.message ?? `Failed to ${action}`);
            }

            if (action === 'delete') {
                window.location.href = '/events';
            } else {
                window.location.reload();
            }
        } catch (err: any) {
            setError(err.message);
            setLoading(null);
        }
    }

    return (
        <div className="mb-8 rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-charcoal/5 px-3 py-1.5">
                        <span className="text-xs font-bold uppercase tracking-wider text-charcoal/40">Status</span>
                        <span className={`ml-2 text-sm font-bold ${status === 'PUBLISHED' ? 'text-emerald-600' :
                            status === 'DRAFT' ? 'text-amber-600' : 'text-gray-500'
                            }`}>
                            {status}
                        </span>
                    </div>
                    {error && (
                        <div className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                            <AlertCircle className="h-3.5 w-3.5" />
                            {error}
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href={`/events/${slug}/edit`}
                        className="inline-flex items-center gap-2 rounded-xl border border-charcoal/10 px-4 py-2 text-sm font-semibold text-charcoal transition-colors hover:bg-charcoal/5"
                    >
                        <Edit3 className="h-4 w-4" />
                        Edit
                    </Link>

                    {registrationMode === 'INTERNAL' && (
                        <Link
                            href={`/events/${slug}/participants`}
                            className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
                        >
                            <Users className="h-4 w-4" />
                            View Participants
                        </Link>
                    )}

                    {status === 'DRAFT' && (
                        <button
                            onClick={() => handleAction('publish')}
                            disabled={!!loading}
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-emerald-700 disabled:opacity-50"
                        >
                            {loading === 'publish' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                            Publish
                        </button>
                    )}

                    {status === 'PUBLISHED' && (
                        <button
                            onClick={() => handleAction('archive')}
                            disabled={!!loading}
                            className="inline-flex items-center gap-2 rounded-xl border border-charcoal/10 px-4 py-2 text-sm font-semibold text-charcoal/70 transition-colors hover:bg-charcoal/5 disabled:opacity-50"
                        >
                            {loading === 'archive' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Archive className="h-4 w-4" />}
                            Archive
                        </button>
                    )}

                    <button
                        onClick={() => handleAction('delete')}
                        disabled={!!loading}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-100 px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                    >
                        {loading === 'delete' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}
