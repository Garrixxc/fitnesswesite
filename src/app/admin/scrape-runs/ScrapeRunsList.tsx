'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
    Activity, AlertTriangle, Archive, Clock, CheckCircle, XCircle, Filter,
} from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';

// ─── Types ────────────────────────────────────────────────────────────────────

interface RunRow {
    id: string;
    source: string;
    startedAt: string;
    finishedAt: string | null;
    status: 'RUNNING' | 'SUCCESS' | 'ABORTED' | 'FAILED';
    scrapedCount: number;
    insertedCount: number;
    updatedCount: number;
    unchangedCount: number;
    archivedCount: number;
    missedCount: number;
    abortReason: string | null;
    dryRun: boolean;
    _count: { pendingChanges: number };
}

interface Summary {
    totalRuns24h: number;
    abortedRuns24h: number;
    archived24h: number;
    pendingChanges: number;
    lastSuccessPerScraper: Record<string, string | null>;
}

interface Props {
    runs: RunRow[];
    summary: Summary;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const SCRAPERS = ['indiarunning', 'procam', 'runizen', 'bookmymarathon', 'bsfindia', 'triathlonbharath'];
const STATUSES = ['SUCCESS', 'ABORTED', 'FAILED', 'RUNNING'] as const;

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

function duration(start: string, end: string | null): string {
    if (!end) return '—';
    const ms = new Date(end).getTime() - new Date(start).getTime();
    const secs = Math.round(ms / 1000);
    if (secs < 60) return `${secs}s`;
    return `${Math.floor(secs / 60)}m ${secs % 60}s`;
}

function statusBadge(status: string) {
    const classes: Record<string, string> = {
        SUCCESS: 'bg-emerald-100 text-emerald-800',
        ABORTED: 'bg-amber-100 text-amber-800',
        FAILED:  'bg-red-100 text-red-800',
        RUNNING: 'bg-sky-100 text-sky-800',
    };
    return (
        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${classes[status] ?? 'bg-charcoal/10 text-charcoal/60'}`}>
            {status}
        </span>
    );
}

function isStale(isoDate: string | null, thresholdHours: number): boolean {
    if (!isoDate) return true;
    return Date.now() - new Date(isoDate).getTime() > thresholdHours * 60 * 60 * 1000;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ScrapeRunsList({ runs, summary }: Props) {
    const [scraperFilter, setScraperFilter] = useState<Set<string>>(new Set());
    const [statusFilter, setStatusFilter]   = useState<Set<string>>(new Set());
    const [showFilters, setShowFilters]     = useState(false);

    const filtered = runs.filter(r => {
        if (scraperFilter.size > 0 && !scraperFilter.has(r.source)) return false;
        if (statusFilter.size > 0 && !statusFilter.has(r.status)) return false;
        return true;
    });

    const toggleFilter = (set: Set<string>, val: string): Set<string> => {
        const next = new Set(set);
        if (next.has(val)) next.delete(val);
        else next.add(val);
        return next;
    };

    const staleScrapers = SCRAPERS.filter(s => isStale(summary.lastSuccessPerScraper[s], 36));

    return (
        <>
            <AdminHeader title="Scrape Runs" description="Monitor the content ingestion pipeline" />

            <div className="space-y-6 p-6 md:p-8">
                {/* Summary cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <SummaryCard
                        label="Runs (24h)"
                        value={summary.totalRuns24h}
                        icon={<Activity className="h-5 w-5" />}
                        color="default"
                    />
                    <SummaryCard
                        label="Aborted (24h)"
                        value={summary.abortedRuns24h}
                        icon={<AlertTriangle className="h-5 w-5" />}
                        color={summary.abortedRuns24h > 0 ? 'red' : 'default'}
                    />
                    <SummaryCard
                        label="Archived (24h)"
                        value={summary.archived24h}
                        icon={<Archive className="h-5 w-5" />}
                        color={summary.archived24h > 5 ? 'yellow' : 'default'}
                    />
                    <Link href="/admin/scrape-runs/pending" className="block">
                        <SummaryCard
                            label="Pending Changes"
                            value={summary.pendingChanges}
                            icon={<Clock className="h-5 w-5" />}
                            color={summary.pendingChanges > 0 ? 'yellow' : 'default'}
                        />
                    </Link>
                </div>

                {/* Stale scrapers warning */}
                {staleScrapers.length > 0 && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                        <div className="flex items-center gap-2 text-sm font-semibold text-red-800">
                            <XCircle className="h-4 w-4" />
                            Scrapers with no success in &gt;36h:
                        </div>
                        <p className="mt-1 text-sm text-red-700">
                            {staleScrapers.join(', ')}
                        </p>
                    </div>
                )}

                {/* Filters */}
                <div className="flex items-center justify-between">
                    <p className="text-sm text-charcoal/70">
                        {filtered.length} {filtered.length === 1 ? 'run' : 'runs'}
                    </p>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center gap-2 rounded-xl border border-charcoal/10 bg-white px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-light-grey"
                    >
                        <Filter className="h-4 w-4" />
                        Filters
                        {(scraperFilter.size > 0 || statusFilter.size > 0) && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-charcoal text-[10px] text-white">
                                {scraperFilter.size + statusFilter.size}
                            </span>
                        )}
                    </button>
                </div>

                {showFilters && (
                    <div className="rounded-xl border border-charcoal/10 bg-white p-4 space-y-3">
                        <div>
                            <p className="text-xs font-semibold text-charcoal/60 uppercase mb-2">Scraper</p>
                            <div className="flex flex-wrap gap-2">
                                {SCRAPERS.map(s => (
                                    <button
                                        key={s}
                                        onClick={() => setScraperFilter(toggleFilter(scraperFilter, s))}
                                        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                                            scraperFilter.has(s)
                                                ? 'bg-charcoal text-white'
                                                : 'bg-charcoal/5 text-charcoal/70 hover:bg-charcoal/10'
                                        }`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-charcoal/60 uppercase mb-2">Status</p>
                            <div className="flex flex-wrap gap-2">
                                {STATUSES.map(s => (
                                    <button
                                        key={s}
                                        onClick={() => setStatusFilter(toggleFilter(statusFilter, s))}
                                        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                                            statusFilter.has(s)
                                                ? 'bg-charcoal text-white'
                                                : 'bg-charcoal/5 text-charcoal/70 hover:bg-charcoal/10'
                                        }`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Runs table */}
                {filtered.length === 0 ? (
                    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-3xl border border-charcoal/10 bg-white p-12 text-center shadow-sm">
                        <Activity className="h-14 w-14 text-charcoal/40" />
                        <h3 className="mt-4 text-lg font-semibold text-charcoal">No runs found</h3>
                        <p className="mt-2 text-sm text-charcoal/70">Adjust your filters or wait for the next cron run</p>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-3xl border border-charcoal/10 bg-white shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-charcoal/10 bg-light-grey/50">
                                        <th className="px-5 py-3.5 font-semibold text-charcoal">Started</th>
                                        <th className="px-5 py-3.5 font-semibold text-charcoal">Scraper</th>
                                        <th className="px-5 py-3.5 font-semibold text-charcoal">Status</th>
                                        <th className="px-5 py-3.5 font-semibold text-charcoal text-center">Scraped</th>
                                        <th className="px-5 py-3.5 font-semibold text-charcoal text-center">Ins</th>
                                        <th className="px-5 py-3.5 font-semibold text-charcoal text-center">Upd</th>
                                        <th className="px-5 py-3.5 font-semibold text-charcoal text-center">Arc</th>
                                        <th className="px-5 py-3.5 font-semibold text-charcoal text-center">PC</th>
                                        <th className="px-5 py-3.5 font-semibold text-charcoal">Duration</th>
                                        <th className="w-0 px-5 py-3.5" />
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map(run => (
                                        <tr
                                            key={run.id}
                                            className="border-b border-charcoal/5 transition-colors hover:bg-light-grey/30"
                                        >
                                            <td className="px-5 py-3.5 whitespace-nowrap" title={new Date(run.startedAt).toLocaleString()}>
                                                {timeAgo(run.startedAt)}
                                            </td>
                                            <td className="px-5 py-3.5 whitespace-nowrap font-medium text-charcoal">
                                                {run.source}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                {statusBadge(run.status)}
                                                {run.dryRun && (
                                                    <span className="ml-1.5 inline-flex rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-700">
                                                        DRY
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5 text-center text-charcoal/80">{run.scrapedCount}</td>
                                            <td className="px-5 py-3.5 text-center text-charcoal/80">{run.insertedCount}</td>
                                            <td className="px-5 py-3.5 text-center text-charcoal/80">{run.updatedCount}</td>
                                            <td className="px-5 py-3.5 text-center text-charcoal/80">
                                                {run.archivedCount > 0 ? (
                                                    <span className="font-semibold text-amber-700">{run.archivedCount}</span>
                                                ) : run.archivedCount}
                                            </td>
                                            <td className="px-5 py-3.5 text-center text-charcoal/80">
                                                {run._count.pendingChanges > 0 ? (
                                                    <span className="font-semibold text-sky-700">{run._count.pendingChanges}</span>
                                                ) : '—'}
                                            </td>
                                            <td className="px-5 py-3.5 whitespace-nowrap text-charcoal/70">
                                                {duration(run.startedAt, run.finishedAt)}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <Link
                                                    href={`/admin/scrape-runs/${run.id}`}
                                                    className="rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-medium text-charcoal transition-colors hover:bg-light-grey"
                                                >
                                                    View
                                                </Link>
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

// ─── Sub-components ───────────────────────────────────────────────────────────

function SummaryCard({ label, value, icon, color }: {
    label: string;
    value: number;
    icon: React.ReactNode;
    color: 'default' | 'red' | 'yellow';
}) {
    const bg = color === 'red' ? 'bg-red-50 border-red-200'
             : color === 'yellow' ? 'bg-amber-50 border-amber-200'
             : 'bg-white border-charcoal/10';
    const iconBg = color === 'red' ? 'bg-red-100 text-red-700'
                 : color === 'yellow' ? 'bg-amber-100 text-amber-700'
                 : 'bg-charcoal/10 text-charcoal';
    const valueCls = color === 'red' ? 'text-red-800'
                   : color === 'yellow' ? 'text-amber-800'
                   : 'text-charcoal';

    return (
        <div className={`overflow-hidden rounded-2xl border p-5 shadow-sm ${bg}`}>
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs font-semibold text-charcoal/60 uppercase">{label}</p>
                    <p className={`mt-1 font-heading text-2xl font-bold ${valueCls}`}>{value}</p>
                </div>
                <div className={`rounded-xl p-2.5 ${iconBg}`}>{icon}</div>
            </div>
        </div>
    );
}
