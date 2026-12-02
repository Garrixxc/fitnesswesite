'use client';

import { useState, useEffect, useCallback } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
    Users,
    Search,
    Filter,
    Download,
    CheckCircle2,
    XCircle,
    Trash2,
    MoreVertical,
    Calendar,
    Mail,
    Phone,
    Clock
} from 'lucide-react';
import { toast } from 'sonner';
import { ROLE_LABEL, BATTING_LABEL, BOWLING_LABEL } from '@/lib/cricket';

type PaymentStatus = 'PENDING' | 'UNDER_REVIEW' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

interface Registration {
    id: string;
    name: string;
    email: string;
    phone: string;
    status: 'CONFIRMED' | 'PENDING' | 'CANCELLED' | 'WAITLISTED';
    createdAt: string;
    event: {
        title: string;
        slug: string;
        startDate: string;
    };
    registrationOption?: {
        name: string;
    };
    age?: number | null;
    photoUrl?: string | null;
    referenceCode?: string | null;
    formAnswers?: Record<string, any> | null;
    payment?: {
        amount: number;
        status: PaymentStatus;
        paymentMethod: string | null;
        upiUtr: string | null;
        proofUrl: string | null;
        submittedAt: string | null;
        failureReason: string | null;
    } | null;
}

const PAYMENT_BADGE: Record<PaymentStatus, string> = {
    PENDING: 'bg-charcoal/10 text-charcoal/70',
    UNDER_REVIEW: 'bg-amber-100 text-amber-800',
    COMPLETED: 'bg-emerald-100 text-emerald-700',
    FAILED: 'bg-red-100 text-red-700',
    REFUNDED: 'bg-charcoal/10 text-charcoal',
};
const PAYMENT_LABEL: Record<PaymentStatus, string> = {
    PENDING: 'Awaiting payment',
    UNDER_REVIEW: 'To verify',
    COMPLETED: 'Paid',
    FAILED: 'Rejected',
    REFUNDED: 'Refunded',
};

function csvCell(v: unknown) {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function AdminRegistrationsPage() {
    const [registrations, setRegistrations] = useState<Registration[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const fetchRegistrations = useCallback(async () => {
        setLoading(true);
        try {
            const url = new URL('/api/admin/registrations', window.location.origin);
            if (statusFilter === 'PAYMENT_REVIEW') url.searchParams.append('paymentStatus', 'UNDER_REVIEW');
            else if (statusFilter !== 'ALL') url.searchParams.append('status', statusFilter);
            if (search) url.searchParams.append('search', search);

            const res = await fetch(url.toString());
            if (!res.ok) throw new Error('Failed to fetch registrations');
            const data = await res.json();
            setRegistrations(data);
        } catch (error) {
            toast.error('Could not load registrations');
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [statusFilter, search]);

    useEffect(() => {
        fetchRegistrations();
    }, [fetchRegistrations]);

    const updateStatus = async (id: string, newStatus: string) => {
        try {
            const res = await fetch('/api/admin/registrations', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status: newStatus }),
            });

            if (!res.ok) throw new Error('Failed to update status');

            toast.success(`Registration marked as ${newStatus.toLowerCase()}`);
            fetchRegistrations();
        } catch (error) {
            toast.error('Update failed');
        }
    };

    const verifyPayment = async (reg: Registration, action: 'approve' | 'reject') => {
        let reason: string | null = null;
        if (action === 'approve') {
            if (!confirm(`Confirm you received ₹${reg.payment?.amount} from ${reg.name}\nUTR ${reg.payment?.upiUtr} · Ref ${reg.referenceCode}?`)) return;
        } else {
            reason = prompt('Reason for rejecting (shown to the player):', 'UTR not found in our UPI history');
            if (!reason) return;
        }
        try {
            const res = await fetch(`/api/admin/registrations/${reg.id}/verify-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(action === 'approve' ? { action } : { action, reason }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error?.message || 'Failed');
            toast.success(action === 'approve' ? 'Payment verified — player confirmed' : 'Payment rejected — player notified');
            fetchRegistrations();
        } catch (error: any) {
            toast.error(error.message || 'Update failed');
        }
    };

    const exportCsv = () => {
        const header = ['Name', 'Email', 'Phone', 'Age', 'Event', 'Status', 'Payment', 'Amount', 'UTR', 'Ref',
            'Role', 'Batting', 'Bowling', 'Jersey name', 'Jersey #', 'T-shirt', 'Society', 'Experience', 'Photo'];
        const rows = filteredRegistrations.map((r) => {
            const a = r.formAnswers ?? {};
            return [r.name, r.email, r.phone, r.age, r.event.title, r.status, r.payment?.status, r.payment?.amount,
                r.payment?.upiUtr, r.referenceCode, ROLE_LABEL[a.role] ?? a.role, BATTING_LABEL[a.battingHand] ?? a.battingHand,
                BOWLING_LABEL[a.bowlingStyle] ?? a.bowlingStyle, a.jerseyName, a.jerseyNumber, a.tshirtSize, a.society,
                a.experience, r.photoUrl];
        });
        const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = `registrations-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const deleteRegistration = async (id: string) => {
        if (!confirm('Are you sure you want to delete this registration? This action cannot be undone.')) return;

        try {
            const res = await fetch(`/api/admin/registrations?id=${id}`, {
                method: 'DELETE',
            });

            if (!res.ok) throw new Error('Failed to delete');

            toast.success('Registration deleted');
            fetchRegistrations();
        } catch (error) {
            toast.error('Delete failed');
        }
    };

    const filteredRegistrations = registrations.filter(reg =>
        reg.name.toLowerCase().includes(search.toLowerCase()) ||
        reg.email.toLowerCase().includes(search.toLowerCase()) ||
        reg.event.title.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>
            <AdminHeader
                title="Registrations"
                description="Manage all event registrations system-wide"
            />

            <div className="space-y-6 p-8">
                {/* Stats Summary */}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                                <Users className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <p className="text-sm text-charcoal/60">Total Registrations</p>
                                <p className="text-2xl font-bold text-charcoal">{registrations.length}</p>
                            </div>
                        </div>
                    </div>
                    <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
                                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-sm text-charcoal/60">Confirmed</p>
                                <p className="text-2xl font-bold text-charcoal">
                                    {registrations.filter(r => r.status === 'CONFIRMED').length}
                                </p>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={() => setStatusFilter('PAYMENT_REVIEW')}
                        className="rounded-2xl border border-charcoal/10 bg-white p-6 text-left shadow-sm hover:border-amber-300"
                    >
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100">
                                <Clock className="h-6 w-6 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-sm text-charcoal/60">UPI payments to verify</p>
                                <p className="text-2xl font-bold text-charcoal">
                                    {registrations.filter(r => r.payment?.status === 'UNDER_REVIEW').length}
                                </p>
                            </div>
                        </div>
                    </button>
                </div>

                {/* Filters and Search */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-charcoal/40" />
                        <input
                            type="text"
                            placeholder="Search by name, email, or event..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-charcoal/10 bg-white py-3 pl-12 pr-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 rounded-xl border border-charcoal/10 bg-white px-4 py-2">
                            <Filter className="h-4 w-4 text-charcoal/60" />
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="bg-transparent text-sm font-medium text-charcoal outline-none"
                            >
                                <option value="ALL">All Status</option>
                                <option value="PAYMENT_REVIEW">UPI payments to verify</option>
                                <option value="CONFIRMED">Confirmed</option>
                                <option value="PENDING">Pending</option>
                                <option value="CANCELLED">Cancelled</option>
                                <option value="WAITLISTED">Waitlisted</option>
                            </select>
                        </div>
                        <button
                            onClick={exportCsv}
                            className="flex items-center gap-2 rounded-xl border border-charcoal/10 bg-white px-4 py-2 text-sm font-medium text-charcoal hover:bg-light-grey/50"
                        >
                            <Download className="h-4 w-4" /> Export CSV
                        </button>
                    </div>
                </div>

                {/* Registrations Table */}
                <div className="overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-charcoal/5 bg-light-grey/50">
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-charcoal/50">Participant</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-charcoal/50">Event</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-charcoal/50">Status</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-charcoal/50">Payment</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-charcoal/50">Date</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-charcoal/50 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-charcoal/5">
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-charcoal/60">
                                            Loading registrations...
                                        </td>
                                    </tr>
                                ) : filteredRegistrations.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-charcoal/60">
                                            No registrations found matching your criteria.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredRegistrations.map((reg) => (
                                        <tr key={reg.id} className="group hover:bg-light-grey/30">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    {reg.photoUrl && (
                                                        <a href={reg.photoUrl} target="_blank" rel="noopener noreferrer" className="shrink-0">
                                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                                            <img src={reg.photoUrl} alt="" className="h-10 w-10 rounded-lg object-cover" />
                                                        </a>
                                                    )}
                                                    <div>
                                                        <div className="font-semibold text-charcoal">{reg.name}{reg.age ? <span className="font-normal text-charcoal/50"> · {reg.age}y</span> : null}</div>
                                                        {reg.formAnswers?.role && (
                                                            <div className="text-xs text-charcoal/60">
                                                                {ROLE_LABEL[reg.formAnswers.role] ?? reg.formAnswers.role}
                                                                {reg.formAnswers.bowlingStyle && reg.formAnswers.bowlingStyle !== 'NONE' && ` · ${BOWLING_LABEL[reg.formAnswers.bowlingStyle]}`}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-0.5 mt-1 text-xs text-charcoal/60">
                                                    <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {reg.email}</span>
                                                    <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {reg.phone}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-charcoal">{reg.event.title}</div>
                                                <div className="mt-1 flex items-center gap-1 text-xs text-charcoal/60">
                                                    <Calendar className="h-3 w-3" />
                                                    {new Date(reg.event.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                                </div>
                                                {reg.registrationOption && (
                                                    <div className="mt-1 inline-flex rounded bg-charcoal/5 px-1.5 py-0.5 text-[10px] uppercase font-bold text-charcoal/60">
                                                        {reg.registrationOption.name}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${reg.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' :
                                                        reg.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                                                            reg.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                                                                'bg-charcoal/10 text-charcoal'
                                                    }`}>
                                                    {reg.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {reg.payment ? (
                                                    <div className="space-y-1 text-xs">
                                                        <span className={`inline-flex rounded-full px-2.5 py-1 font-semibold ${PAYMENT_BADGE[reg.payment.status]}`}>
                                                            {PAYMENT_LABEL[reg.payment.status]} · ₹{reg.payment.amount}
                                                        </span>
                                                        {reg.payment.paymentMethod === 'UPI_MANUAL' && (
                                                            <div className="font-mono text-charcoal/70">
                                                                {reg.referenceCode}
                                                                {reg.payment.upiUtr && <> · UTR {reg.payment.upiUtr}</>}
                                                            </div>
                                                        )}
                                                        {reg.payment.proofUrl && (
                                                            <a href={reg.payment.proofUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                                                                Screenshot
                                                            </a>
                                                        )}
                                                        {reg.payment.status === 'FAILED' && reg.payment.failureReason && (
                                                            <div className="text-red-600">{reg.payment.failureReason}</div>
                                                        )}
                                                        {reg.payment.status === 'UNDER_REVIEW' && (
                                                            <div className="flex gap-2 pt-1">
                                                                <button onClick={() => verifyPayment(reg, 'approve')}
                                                                    className="rounded-lg bg-emerald-600 px-2.5 py-1 font-semibold text-white hover:bg-emerald-700">
                                                                    Verify
                                                                </button>
                                                                <button onClick={() => verifyPayment(reg, 'reject')}
                                                                    className="rounded-lg border border-red-200 px-2.5 py-1 font-semibold text-red-600 hover:bg-red-50">
                                                                    Reject
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-charcoal/40">—</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-charcoal/60">
                                                {new Date(reg.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {reg.status !== 'CONFIRMED' && (
                                                        <button
                                                            onClick={() => updateStatus(reg.id, 'CONFIRMED')}
                                                            className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50 transition-colors"
                                                            title="Confirm"
                                                        >
                                                            <CheckCircle2 className="h-5 w-5" />
                                                        </button>
                                                    )}
                                                    {reg.status !== 'CANCELLED' && (
                                                        <button
                                                            onClick={() => updateStatus(reg.id, 'CANCELLED')}
                                                            className="rounded-lg p-2 text-red-600 hover:bg-red-50 transition-colors"
                                                            title="Cancel"
                                                        >
                                                            <XCircle className="h-5 w-5" />
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => deleteRegistration(reg.id)}
                                                        className="rounded-lg p-2 text-charcoal/40 hover:bg-red-50 hover:text-red-600 transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="h-5 w-5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
