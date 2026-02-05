'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Pencil, Trash2, Copy, TrendingUp, Calendar, Users, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface DiscountCode {
    id: string;
    code: string;
    description: string | null;
    type: 'PERCENTAGE' | 'FIXED_AMOUNT';
    value: number;
    applicableToAllEvents: boolean;
    minAmount: number | null;
    maxDiscount: number | null;
    usageLimit: number | null;
    usageCount: number;
    perUserLimit: number | null;
    validFrom: string;
    validUntil: string;
    active: boolean;
    createdBy: string;
    createdAt: string;
    _count: {
        registrations: number;
    };
}

export default function DiscountCodesPage() {
    const [codes, setCodes] = useState<DiscountCode[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'active' | 'expired'>('all');

    useEffect(() => {
        fetchCodes();
    }, []);

    const fetchCodes = async () => {
        try {
            const res = await fetch('/api/admin/discount-codes');
            if (!res.ok) throw new Error('Failed to fetch codes');
            const data = await res.json();
            setCodes(data);
        } catch (error) {
            toast.error('Failed to load discount codes');
        } finally {
            setLoading(false);
        }
    };

    const toggleActive = async (id: string, currentActive: boolean) => {
        try {
            const res = await fetch(`/api/admin/discount-codes/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ active: !currentActive }),
            });

            if (!res.ok) throw new Error('Failed to update');

            toast.success(currentActive ? 'Code deactivated' : 'Code activated');
            fetchCodes();
        } catch (error) {
            toast.error('Failed to update code');
        }
    };

    const deleteCode = async (id: string, code: string) => {
        if (!confirm(`Delete discount code "${code}"?`)) return;

        try {
            const res = await fetch(`/api/admin/discount-codes/${id}`, {
                method: 'DELETE',
            });

            if (!res.ok) throw new Error('Failed to delete');

            toast.success('Code deleted');
            fetchCodes();
        } catch (error) {
            toast.error('Failed to delete code');
        }
    };

    const copyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        toast.success('Code copied to clipboard!');
    };

    const isExpired = (validUntil: string) => new Date(validUntil) < new Date();
    const isUpcoming = (validFrom: string) => new Date(validFrom) > new Date();

    const filteredCodes = codes.filter(code => {
        if (filter === 'active') return code.active && !isExpired(code.validUntil);
        if (filter === 'expired') return isExpired(code.validUntil);
        return true;
    });

    const stats = {
        total: codes.length,
        active: codes.filter(c => c.active && !isExpired(c.validUntil)).length,
        expired: codes.filter(c => isExpired(c.validUntil)).length,
        totalUsage: codes.reduce((sum, c) => sum + c._count.registrations, 0),
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12 text-charcoal/70">Loading...</div>
        );
    }

    return (
        <div className="space-y-6 p-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-charcoal">Discount Codes</h1>
                    <p className="mt-2 text-charcoal/70">Manage promotional codes and track usage</p>
                </div>
                <Link
                    href="/admin/discount-codes/new"
                    className="btn-primary-ac flex items-center gap-2 text-sm"
                >
                    <Plus className="h-5 w-5" />
                    New Code
                </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
                <div className="rounded-xl border border-charcoal/10 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-sky-100 p-2">
                            <TrendingUp className="h-5 w-5 text-sky-700" />
                        </div>
                        <div>
                            <p className="text-sm text-charcoal/70">Total Codes</p>
                            <p className="text-2xl font-bold text-charcoal">{stats.total}</p>
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-charcoal/10 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-emerald-100 p-2">
                            <Calendar className="h-5 w-5 text-emerald-700" />
                        </div>
                        <div>
                            <p className="text-sm text-charcoal/70">Active</p>
                            <p className="text-2xl font-bold text-charcoal">{stats.active}</p>
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-charcoal/10 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-red-100 p-2">
                            <AlertCircle className="h-5 w-5 text-red-600" />
                        </div>
                        <div>
                            <p className="text-sm text-charcoal/70">Expired</p>
                            <p className="text-2xl font-bold text-charcoal">{stats.expired}</p>
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-charcoal/10 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-violet-100 p-2">
                            <Users className="h-5 w-5 text-violet-700" />
                        </div>
                        <div>
                            <p className="text-sm text-charcoal/70">Total Uses</p>
                            <p className="text-2xl font-bold text-charcoal">{stats.totalUsage}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex gap-2">
                {(['all', 'active', 'expired'] as const).map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`rounded-full px-4 py-2 text-sm font-semibold capitalize transition-colors ${
                            filter === f
                                ? 'bg-charcoal text-white'
                                : 'border border-charcoal/20 bg-white text-charcoal/70 hover:bg-light-grey'
                        }`}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {filteredCodes.length === 0 ? (
                <div className="rounded-2xl border border-charcoal/10 bg-white p-12 text-center shadow-sm">
                    <TrendingUp className="mx-auto h-12 w-12 text-charcoal/40" />
                    <h3 className="mt-4 text-lg font-semibold text-charcoal">No discount codes</h3>
                    <p className="mt-2 text-charcoal/70">Create your first discount code to get started</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredCodes.map((code) => {
                        const expired = isExpired(code.validUntil);
                        const upcoming = isUpcoming(code.validFrom);
                        const usagePercent = code.usageLimit
                            ? (code._count.registrations / code.usageLimit) * 100
                            : 0;

                        return (
                            <div
                                key={code.id}
                                className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm transition-colors hover:bg-light-grey/50"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3">
                                            <h3 className="text-2xl font-bold text-charcoal">{code.code}</h3>
                                            <button
                                                onClick={() => copyCode(code.code)}
                                                className="rounded-lg bg-light-grey p-2 text-charcoal/70 transition-colors hover:bg-charcoal/10 hover:text-charcoal"
                                            >
                                                <Copy className="h-4 w-4" />
                                            </button>
                                            {!code.active && (
                                                <span className="rounded-full bg-charcoal/10 px-3 py-1 text-xs font-semibold text-charcoal/70">
                                                    Inactive
                                                </span>
                                            )}
                                            {expired && (
                                                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                                                    Expired
                                                </span>
                                            )}
                                            {upcoming && (
                                                <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">
                                                    Upcoming
                                                </span>
                                            )}
                                        </div>

                                        {code.description && (
                                            <p className="mt-2 text-charcoal/70">{code.description}</p>
                                        )}

                                        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                            <div>
                                                <p className="text-sm text-charcoal/60">Discount</p>
                                                <p className="font-semibold text-charcoal">
                                                    {code.type === 'PERCENTAGE'
                                                        ? `${code.value}% off`
                                                        : `₹${code.value} off`}
                                                    {code.maxDiscount && code.type === 'PERCENTAGE' && (
                                                        <span className="text-sm text-charcoal/60">
                                                            {' '}(max ₹{code.maxDiscount})
                                                        </span>
                                                    )}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-sm text-charcoal/60">Valid Period</p>
                                                <p className="font-semibold text-charcoal">
                                                    {new Date(code.validFrom).toLocaleDateString()} -{' '}
                                                    {new Date(code.validUntil).toLocaleDateString()}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-sm text-charcoal/60">Usage</p>
                                                <p className="font-semibold text-charcoal">
                                                    {code._count.registrations}
                                                    {code.usageLimit && ` / ${code.usageLimit}`}
                                                    {!code.usageLimit && ' (unlimited)'}
                                                </p>
                                                {code.usageLimit && (
                                                    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-charcoal/10">
                                                        <div
                                                            className={`h-full transition-all ${
                                                                usagePercent >= 90
                                                                    ? 'bg-red-500'
                                                                    : usagePercent >= 70
                                                                      ? 'bg-amber-500'
                                                                      : 'bg-emerald-500'
                                                            }`}
                                                            style={{ width: `${Math.min(usagePercent, 100)}%` }}
                                                        />
                                                    </div>
                                                )}
                                            </div>

                                            <div>
                                                <p className="text-sm text-charcoal/60">Min Amount</p>
                                                <p className="font-semibold text-charcoal">
                                                    {code.minAmount ? `₹${code.minAmount}` : 'None'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => toggleActive(code.id, code.active)}
                                            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                                                code.active
                                                    ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                                    : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                            }`}
                                        >
                                            {code.active ? 'Deactivate' : 'Activate'}
                                        </button>
                                        <button
                                            onClick={() => deleteCode(code.id, code.code)}
                                            className="rounded-xl bg-red-50 p-2 text-red-600 transition-colors hover:bg-red-100"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
