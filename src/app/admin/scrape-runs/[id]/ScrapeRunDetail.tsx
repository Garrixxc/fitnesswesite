'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft, Clock, CheckCircle, XCircle, AlertTriangle,
    ChevronDown, ChevronRight, Code, Plus, RefreshCw, Archive,
} from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';

// ─── Types ────────────────────────────────────────────────────────────────────

interface PendingChangeRow {
    id: string;
    field: string;
    oldValue: unknown;
    newValue: unknown;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    detectedAt: string;
    reviewedAt: string | null;
    event: { id: string; title: string; slug: string };
}

interface StagingRow {
    id: string;
    sourceId: string;
    contentHash: string;
    createdAt: string;
}

interface RunData {
    id: string;
    source: string;
    startedAt: string;
    finishedAt: string | null;
    status: string;
    scrapedCount: number;
    insertedCount: number;
    updatedCount: number;
    unchangedCount: number;
    archivedCount: number;
    missedCount: number;
    abortReason: string | null;
    dryRun: boolean;
    log: RunLog | null;
    staging: StagingRow[];
    pendingChanges: PendingChangeRow[];
}

interface RunLog {
    inserted: Array<{ sourceId: string; title: string }>;
    updated: Array<{ sourceId: string; title: string; fields: string[] }>;
    archived: Array<{ sourceId: string; title: string }>;
    pendingChanges: Array<{ id: string; sourceId: string; field: string }>;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ScrapeRunDetail({ run }: { run: RunData }) {
    const router = useRouter();
    const [showRawJson, setShowRawJson] = useState(false);
    const [expandedSections, setExpandedSections] = useState<Set<string>>(
        new Set(['inserted', 'updated', 'archived', 'pendingChanges'])
    );
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    const log = run.log as RunLog | null;

    const toggleSection = (section: string) => {
        const next = new Set(expandedSections);
        if (next.has(section)) next.delete(section);
        else next.add(section);
        setExpandedSections(next);
    };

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

    const statusIcon = run.status === 'SUCCESS' ? <CheckCircle className="h-5 w-5 text-emerald-600" />
                     : run.status === 'ABORTED' ? <AlertTriangle className="h-5 w-5 text-amber-600" />
                     : run.status === 'FAILED'  ? <XCircle className="h-5 w-5 text-red-600" />
                     : <Clock className="h-5 w-5 text-sky-600" />;

    const durationMs = run.finishedAt
        ? new Date(run.finishedAt).getTime() - new Date(run.startedAt).getTime()
        : null;

    return (
        <>
            <AdminHeader
                title={`Run — ${run.source}`}
                description={`ID: ${run.id}`}
            />

            <div className="space-y-6 p-6 md:p-8">
                {/* Back link */}
                <Link
                    href="/admin/scrape-runs"
                    className="inline-flex items-center gap-2 text-sm font-medium text-charcoal/70 transition-colors hover:text-charcoal"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to runs
                </Link>

                {/* Metadata */}
                <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <MetaItem label="Status" value={
                            <div className="flex items-center gap-2">{statusIcon} <span className="font-semibold">{run.status}</span></div>
                        } />
                        <MetaItem label="Scraper" value={run.source} />
                        <MetaItem label="Started" value={new Date(run.startedAt).toLocaleString()} />
                        <MetaItem label="Duration" value={durationMs ? `${Math.round(durationMs / 1000)}s` : '—'} />
                        <MetaItem label="Scraped" value={run.scrapedCount} />
                        <MetaItem label="Inserted" value={run.insertedCount} />
                        <MetaItem label="Updated" value={run.updatedCount} />
                        <MetaItem label="Unchanged" value={run.unchangedCount} />
                        <MetaItem label="Archived" value={run.archivedCount} />
                        <MetaItem label="Missed" value={run.missedCount} />
                        <MetaItem label="Dry Run" value={run.dryRun ? 'Yes' : 'No'} />
                        {run.abortReason && (
                            <div className="sm:col-span-2 lg:col-span-4">
                                <MetaItem label="Abort Reason" value={
                                    <span className="text-red-700">{run.abortReason}</span>
                                } />
                            </div>
                        )}
                    </div>
                </div>

                {/* Log sections */}
                {log && (
                    <div className="space-y-4">
                        <LogSection
                            title="Inserted"
                            icon={<Plus className="h-4 w-4 text-emerald-600" />}
                            count={log.inserted.length}
                            expanded={expandedSections.has('inserted')}
                            onToggle={() => toggleSection('inserted')}
                        >
                            {log.inserted.map((e, i) => (
                                <div key={i} className="flex items-center justify-between py-2 border-b border-charcoal/5 last:border-0">
                                    <span className="text-sm text-charcoal">{e.title}</span>
                                    <span className="text-xs text-charcoal/50 font-mono">{e.sourceId}</span>
                                </div>
                            ))}
                        </LogSection>

                        <LogSection
                            title="Updated"
                            icon={<RefreshCw className="h-4 w-4 text-sky-600" />}
                            count={log.updated.length}
                            expanded={expandedSections.has('updated')}
                            onToggle={() => toggleSection('updated')}
                        >
                            {log.updated.map((e, i) => (
                                <div key={i} className="flex items-center justify-between py-2 border-b border-charcoal/5 last:border-0">
                                    <div>
                                        <span className="text-sm text-charcoal">{e.title}</span>
                                        <span className="ml-2 text-xs text-charcoal/50">({e.fields.join(', ')})</span>
                                    </div>
                                    <span className="text-xs text-charcoal/50 font-mono">{e.sourceId}</span>
                                </div>
                            ))}
                        </LogSection>

                        <LogSection
                            title="Archived"
                            icon={<Archive className="h-4 w-4 text-amber-600" />}
                            count={log.archived.length}
                            expanded={expandedSections.has('archived')}
                            onToggle={() => toggleSection('archived')}
                        >
                            {log.archived.map((e, i) => (
                                <div key={i} className="flex items-center justify-between py-2 border-b border-charcoal/5 last:border-0">
                                    <span className="text-sm text-charcoal">{e.title}</span>
                                    <span className="text-xs text-charcoal/50 font-mono">{e.sourceId}</span>
                                </div>
                            ))}
                        </LogSection>
                    </div>
                )}

                {/* Pending changes */}
                {run.pendingChanges.length > 0 && (
                    <div className="rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                        <div className="border-b border-charcoal/10 px-6 py-4">
                            <h3 className="font-heading text-lg font-bold text-charcoal">
                                Pending Changes ({run.pendingChanges.length})
                            </h3>
                        </div>
                        <div className="divide-y divide-charcoal/5">
                            {run.pendingChanges.map(pc => (
                                <div key={pc.id} className="px-6 py-4">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <Link
                                                href={`/admin/events/${pc.event.id}/edit`}
                                                className="text-sm font-semibold text-charcoal hover:underline"
                                            >
                                                {pc.event.title}
                                            </Link>
                                            <div className="mt-2 flex items-center gap-3">
                                                <span className="rounded bg-charcoal/5 px-2 py-0.5 text-xs font-mono text-charcoal/70">
                                                    {pc.field}
                                                </span>
                                                <span className="text-xs text-red-600 line-through">
                                                    {formatValue(pc.oldValue)}
                                                </span>
                                                <span className="text-xs text-charcoal/40">→</span>
                                                <span className="text-xs text-emerald-700 font-medium">
                                                    {formatValue(pc.newValue)}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            {pc.status === 'PENDING' ? (
                                                <>
                                                    <button
                                                        onClick={() => handleAction(pc.id, 'approve')}
                                                        disabled={actionLoading === pc.id}
                                                        className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-50"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleAction(pc.id, 'reject')}
                                                        disabled={actionLoading === pc.id}
                                                        className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            ) : (
                                                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                                    pc.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                                                }`}>
                                                    {pc.status}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Raw JSON toggle */}
                <div className="rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                    <button
                        onClick={() => setShowRawJson(!showRawJson)}
                        className="flex w-full items-center justify-between px-6 py-4 text-sm font-medium text-charcoal/70 transition-colors hover:text-charcoal"
                    >
                        <div className="flex items-center gap-2">
                            <Code className="h-4 w-4" />
                            Raw JSON
                        </div>
                        {showRawJson ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </button>
                    {showRawJson && (
                        <div className="border-t border-charcoal/10 p-6">
                            <pre className="overflow-x-auto rounded-xl bg-charcoal/5 p-4 text-xs text-charcoal/80 font-mono leading-relaxed">
                                {JSON.stringify(run, null, 2)}
                            </pre>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function MetaItem({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div>
            <p className="text-xs font-semibold text-charcoal/50 uppercase">{label}</p>
            <div className="mt-1 text-sm font-medium text-charcoal">{value}</div>
        </div>
    );
}

function LogSection({ title, icon, count, expanded, onToggle, children }: {
    title: string;
    icon: React.ReactNode;
    count: number;
    expanded: boolean;
    onToggle: () => void;
    children: React.ReactNode;
}) {
    return (
        <div className="rounded-2xl border border-charcoal/10 bg-white shadow-sm">
            <button
                onClick={onToggle}
                className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-light-grey/30"
            >
                <div className="flex items-center gap-2">
                    {icon}
                    <span className="font-heading text-sm font-bold text-charcoal">{title}</span>
                    <span className="rounded-full bg-charcoal/10 px-2 py-0.5 text-[10px] font-bold text-charcoal/60">{count}</span>
                </div>
                {expanded ? <ChevronDown className="h-4 w-4 text-charcoal/50" /> : <ChevronRight className="h-4 w-4 text-charcoal/50" />}
            </button>
            {expanded && count > 0 && (
                <div className="border-t border-charcoal/10 px-6 py-2">
                    {children}
                </div>
            )}
        </div>
    );
}

function formatValue(val: unknown): string {
    if (val === null || val === undefined) return '(null)';
    if (typeof val === 'string') {
        // Try formatting as date
        const d = new Date(val);
        if (!isNaN(d.getTime()) && val.includes('T')) {
            return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
        }
        return val;
    }
    return JSON.stringify(val);
}
