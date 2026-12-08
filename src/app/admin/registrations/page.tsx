'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { ArrowUpRight, Copy, Download, Loader2, MessageCircle, Search, X } from 'lucide-react';
import { ROLE_LABEL, BATTING_LABEL, BOWLING_LABEL } from '@/lib/cricket';

type PaymentStatus = 'PENDING' | 'UNDER_REVIEW' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
type RegStatus = 'CONFIRMED' | 'PENDING' | 'CANCELLED' | 'WAITLISTED';

interface Registration {
    id: string;
    name: string;
    email: string;
    phone: string;
    status: RegStatus;
    createdAt: string;
    event: { title: string; slug: string; startDate: string };
    registrationOption?: { name: string } | null;
    age?: number | null;
    photoUrl?: string | null;
    referenceCode?: string | null;
    formAnswers?: Record<string, any> | null;
    discountAmount?: number | null;
    discountCode?: { code: string } | null;
    payment?: {
        amount: number;
        status: PaymentStatus;
        paymentMethod: string | null;
        upiUtr: string | null;
        proofUrl: string | null;
        submittedAt: string | null;
        verifiedAt: string | null;
        failureReason: string | null;
    } | null;
}

// One state per row. A player is only on the public page once YOU approve them.
type State = 'waiting' | 'approved' | 'rejected' | 'incomplete' | 'cancelled';

function stateOf(r: Registration): State {
    if (r.status === 'CANCELLED') return 'cancelled';
    if (r.status === 'CONFIRMED') return 'approved';
    const p = r.payment;
    if (p?.status === 'UNDER_REVIEW' || p?.status === 'COMPLETED') return 'waiting';
    if (p?.status === 'FAILED') return 'rejected';
    return 'incomplete';
}

const STATE: Record<State, { label: string; dot: string }> = {
    waiting: { label: 'Waiting for your OK', dot: 'bg-amber-400' },
    approved: { label: 'Approved · on page', dot: 'bg-emerald-500' },
    rejected: { label: 'Rejected · resubmitting', dot: 'bg-red-500' },
    incomplete: { label: 'Incomplete · no screenshot', dot: 'bg-charcoal/25' },
    cancelled: { label: 'Cancelled', dot: 'bg-charcoal/15' },
};

type Tab = 'waiting' | 'approved' | 'other' | 'cancelled' | 'all';
const TABS: { key: Tab; label: string; match: (s: State) => boolean }[] = [
    { key: 'waiting', label: 'Waiting for OK', match: (s) => s === 'waiting' },
    { key: 'approved', label: 'Approved', match: (s) => s === 'approved' },
    { key: 'other', label: 'Rejected / incomplete', match: (s) => s === 'rejected' || s === 'incomplete' },
    { key: 'cancelled', label: 'Cancelled', match: (s) => s === 'cancelled' },
    { key: 'all', label: 'All', match: (s) => s !== 'cancelled' },
];

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const when = (d: string | null | undefined) =>
    d ? new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';

function whatsappLink(r: Registration, state: State) {
    const digits = r.phone.replace(/\D/g, '');
    const to = digits.length === 10 ? `91${digits}` : digits;
    const url = `https://www.athletecult.com/events/${r.event.slug}`;
    const first = r.name.split(' ')[0];
    const text =
        state === 'approved'
            ? `Hi ${first}, you're approved for ${r.event.title}! Your player card is live: ${url}/league/players`
            : state === 'waiting'
                ? `Hi ${first}, we've received your registration for ${r.event.title} and are checking the payment now.`
                : state === 'rejected'
                    ? `Hi ${first}, we couldn't verify your payment for ${r.event.title}${r.payment?.failureReason ? ` (${r.payment.failureReason})` : ''}. Please open the link and submit again with the correct screenshot: ${url}`
                    : `Hi ${first}, your registration for ${r.event.title} isn't complete yet. Please fill the form, pay by UPI and upload the screenshot here: ${url}`;
    return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
}

async function copy(text: string, what: string) {
    try {
        await navigator.clipboard.writeText(text);
        toast.success(`${what} copied`);
    } catch {
        toast.error('Could not copy');
    }
}

export default function AdminRegistrationsPage() {
    const [registrations, setRegistrations] = useState<Registration[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [tab, setTab] = useState<Tab>('waiting');
    const [eventSlug, setEventSlug] = useState('ALL');
    const [openId, setOpenId] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            const res = await fetch('/api/admin/registrations');
            if (!res.ok) throw new Error();
            setRegistrations(await res.json());
        } catch {
            toast.error('Could not load registrations');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const events = useMemo(() => {
        const m = new Map<string, string>();
        registrations.forEach((r) => m.set(r.event.slug, r.event.title));
        return [...m.entries()];
    }, [registrations]);

    const inEvent = useMemo(
        () => registrations.filter((r) => eventSlug === 'ALL' || r.event.slug === eventSlug),
        [registrations, eventSlug],
    );

    const stats = useMemo(() => {
        const states = inEvent.map(stateOf);
        return {
            players: states.filter((s) => s !== 'cancelled').length,
            approved: states.filter((s) => s === 'approved').length,
            waiting: states.filter((s) => s === 'waiting').length,
            other: states.filter((s) => s === 'rejected' || s === 'incomplete').length,
            collected: inEvent.reduce((sum, r) => sum + (r.status === 'CONFIRMED' && r.payment?.status === 'COMPLETED' ? r.payment.amount : 0), 0),
        };
    }, [inEvent]);

    const visible = useMemo(() => {
        const q = search.trim().toLowerCase();
        const t = TABS.find((x) => x.key === tab)!;
        return inEvent.filter((r) => {
            if (!t.match(stateOf(r))) return false;
            if (!q) return true;
            return [r.name, r.email, r.phone, r.referenceCode, r.payment?.upiUtr, r.formAnswers?.jerseyName]
                .some((v) => v && String(v).toLowerCase().includes(q));
        });
    }, [inEvent, tab, search]);

    const downloadExcel = () => {
        const url = new URL('/api/admin/registrations/export', window.location.origin);
        if (search.trim()) url.searchParams.append('search', search.trim());
        window.location.href = url.toString();
    };

    const open = registrations.find((r) => r.id === openId) ?? null;

    return (
        <div className="min-h-screen bg-white text-charcoal">
            {/* Header */}
            <header className="px-6 pt-10 md:px-12 md:pt-14">
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-charcoal/40">Admin</p>
                        <h1 className="mt-2 font-heading text-5xl font-black leading-none tracking-tight md:text-6xl">Registrations</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        {events.length > 1 && (
                            <select
                                value={eventSlug}
                                onChange={(e) => setEventSlug(e.target.value)}
                                className="h-11 max-w-[16rem] truncate rounded-full border border-charcoal/15 bg-white px-4 text-sm font-semibold outline-none focus:border-charcoal"
                            >
                                <option value="ALL">All events</option>
                                {events.map(([slug, title]) => <option key={slug} value={slug}>{title}</option>)}
                            </select>
                        )}
                        <button
                            onClick={downloadExcel}
                            className="inline-flex h-11 items-center gap-2 rounded-full bg-charcoal px-5 text-sm font-bold text-white transition hover:bg-charcoal/85"
                        >
                            <Download className="h-4 w-4" /> Excel
                        </button>
                    </div>
                </div>

                {/* Ledger */}
                <dl className="mt-8 grid grid-cols-2 border-y-2 border-charcoal sm:mt-10 sm:grid-cols-3 lg:grid-cols-5">
                    {[
                        ['Waiting for OK', stats.waiting, stats.waiting > 0],
                        ['Approved', stats.approved],
                        ['Not complete', stats.other],
                        ['Players', stats.players],
                        ['Collected', inr(stats.collected)],
                    ].map(([label, value, hot], i) => (
                        <div key={label as string}
                            className={`px-3 py-4 sm:px-5 sm:py-5 ${i > 0 ? 'lg:border-l lg:border-charcoal/10' : ''} ${i % 2 === 1 ? 'border-l border-charcoal/10 sm:border-l-0' : ''}`}>
                            <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal/45">
                                {hot ? <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> : null}{label}
                            </dt>
                            <dd className="mt-1.5 font-heading text-3xl font-black tabular-nums tracking-tight sm:mt-2 sm:text-4xl">{loading ? '–' : value}</dd>
                        </div>
                    ))}
                </dl>

                {/* Tabs + search */}
                <div className="mt-8 flex flex-col gap-4 border-b border-charcoal/10 md:flex-row md:items-end md:justify-between">
                    <nav className="-mb-px flex gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {TABS.map((t) => {
                            const count = inEvent.filter((r) => t.match(stateOf(r))).length;
                            const active = tab === t.key;
                            return (
                                <button key={t.key} onClick={() => setTab(t.key)}
                                    className={`whitespace-nowrap border-b-2 pb-3 text-sm transition ${active ? 'border-charcoal font-bold text-charcoal' : 'border-transparent font-medium text-charcoal/45 hover:text-charcoal'}`}>
                                    {t.label}
                                    <sup className={`ml-1 text-[10px] font-bold tabular-nums ${t.key === 'waiting' && count > 0 ? 'text-amber-500' : ''}`}>{count}</sup>
                                </button>
                            );
                        })}
                    </nav>
                    <label className="flex items-center gap-2 pb-3 md:w-72">
                        <Search className="h-4 w-4 shrink-0 text-charcoal/35" />
                        <input value={search} onChange={(e) => setSearch(e.target.value)}
                            placeholder="Name, phone, UTR, ref…"
                            className="w-full bg-transparent text-sm outline-none placeholder:text-charcoal/35" />
                    </label>
                </div>
            </header>

            {/* List */}
            <main className="px-6 pb-24 md:px-12">
                {loading ? (
                    <div className="flex items-center gap-2 py-16 text-sm text-charcoal/50"><Loader2 className="h-4 w-4 animate-spin" /> Loading</div>
                ) : visible.length === 0 ? (
                    <p className="py-16 text-sm text-charcoal/50">
                        {tab === 'waiting' ? 'Nobody waiting for approval. You\'re all caught up.' : 'No registrations here.'}
                    </p>
                ) : (
                    <ul className="divide-y divide-charcoal/10">
                        {visible.map((r) => <Row key={r.id} r={r} showEvent={events.length > 1 && eventSlug === 'ALL'} onOpen={() => setOpenId(r.id)} />)}
                    </ul>
                )}
            </main>

            {open && <Drawer r={open} onClose={() => setOpenId(null)} onChanged={load} />}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────
function Row({ r, showEvent, onOpen }: { r: Registration; showEvent: boolean; onOpen: () => void }) {
    const s = stateOf(r);
    const a = r.formAnswers ?? {};
    const cta = s === 'waiting' ? 'Approve' : null;
    return (
        <li>
            <button onClick={onOpen}
                className="group grid w-full grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-4 py-4 text-left md:grid-cols-[3.5rem_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_7rem]">
                <Avatar r={r} className="h-12 w-12 md:h-14 md:w-14" />
                <div className="min-w-0">
                    <div className={`truncate text-base font-bold ${s === 'cancelled' ? 'text-charcoal/40 line-through' : ''}`}>{r.name}</div>
                    <div className="truncate text-xs text-charcoal/50">
                        {[a.role && (ROLE_LABEL[a.role] ?? a.role), r.age && `${r.age}y`, a.jerseyNumber != null && a.jerseyNumber !== '' && `#${a.jerseyNumber}`, showEvent && r.event.title]
                            .filter(Boolean).join(' · ')}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs md:hidden">
                        <span className={`h-1.5 w-1.5 rounded-full ${STATE[s].dot}`} />{STATE[s].label}
                        {r.payment && <span className="tabular-nums text-charcoal/50">· {inr(r.payment.amount)}</span>}
                    </div>
                </div>
                <div className="hidden font-mono text-sm tabular-nums text-charcoal/70 md:block">{r.phone}</div>
                <div className="hidden md:block">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                        <span className={`h-2 w-2 rounded-full ${STATE[s].dot}`} />{STATE[s].label}
                    </div>
                    {r.payment && (
                        <div className="mt-0.5 text-xs tabular-nums text-charcoal/50">
                            {inr(r.payment.amount)}{r.discountCode ? ` · ${r.discountCode.code}` : ''}
                        </div>
                    )}
                </div>
                <div className="flex justify-end">
                    {cta ? (
                        <span className={`rounded-full px-4 py-2 text-xs font-bold transition bg-emerald-600 text-white group-hover:bg-emerald-700`}>{cta}</span>
                    ) : (
                        <ArrowUpRight className="h-5 w-5 text-charcoal/25 transition group-hover:text-charcoal" />
                    )}
                </div>
            </button>
        </li>
    );
}

function Avatar({ r, className }: { r: Registration; className: string }) {
    if (r.photoUrl) {
        // eslint-disable-next-line @next/next/no-img-element
        return <img src={r.photoUrl} alt="" className={`${className} rounded-lg object-cover`} />;
    }
    const initials = r.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
    return <div className={`${className} flex items-center justify-center rounded-lg bg-charcoal text-sm font-black text-white`}>{initials}</div>;
}

// ─────────────────────────────────────────────────────────────────────
type Confirming = null | 'approve' | 'unapprove' | 'reject' | 'cancel' | 'delete';

function Drawer({ r, onClose, onChanged }: { r: Registration; onClose: () => void; onChanged: () => Promise<void> }) {
    const s = stateOf(r);
    const a = r.formAnswers ?? {};
    const p = r.payment;
    const [confirming, setConfirming] = useState<Confirming>(null);
    const [reason, setReason] = useState('Payment not found in our bank account');
    const [busy, setBusy] = useState(false);

    useEffect(() => { setConfirming(null); }, [r.id]);
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const run = async (fn: () => Promise<Response>, ok: string, close = false) => {
        setBusy(true);
        try {
            const res = await fn();
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error?.message || data.message || 'Something went wrong');
            toast.success(ok);
            setConfirming(null);
            await onChanged();
            if (close) onClose();
        } catch (e: any) {
            toast.error(e.message);
        } finally {
            setBusy(false);
        }
    };

    const verify = (action: 'approve' | 'reject' | 'unapprove') =>
        run(() => fetch(`/api/admin/registrations/${r.id}/verify-payment`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(action === 'reject' ? { action, reason } : { action }),
        }), action === 'approve' ? `${r.name} approved — their card is on the page`
            : action === 'unapprove' ? `${r.name} taken off the page`
            : 'Rejected — the player can submit again');

    const setStatus = (status: RegStatus, msg: string) =>
        run(() => fetch('/api/admin/registrations', {
            method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: r.id, status }),
        }), msg);

    const remove = () => run(() => fetch(`/api/admin/registrations?id=${r.id}`, { method: 'DELETE' }), 'Registration deleted', true);

    const canApprove = s === 'waiting' || s === 'rejected' || s === 'incomplete';
    const details: [string, React.ReactNode][] = [
        ['Phone', r.phone],
        ['Email', r.email],
        ['Age', r.age],
        ['Role', a.role && (ROLE_LABEL[a.role] ?? a.role)],
        ['Batting', a.battingHand && (BATTING_LABEL[a.battingHand] ?? a.battingHand)],
        ['Bowling', a.bowlingStyle && (BOWLING_LABEL[a.bowlingStyle] ?? a.bowlingStyle)],
        ['Jersey', a.jerseyName && `${a.jerseyName}${a.jerseyNumber !== undefined && a.jerseyNumber !== '' ? ` · #${a.jerseyNumber}` : ''}`],
        ['T-shirt', a.tshirtSize],
        ['Registered', when(r.createdAt)],
    ];

    return (
        <div className="fixed inset-0 z-[60] flex justify-end">
            <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-charcoal/30 backdrop-blur-[2px] animate-in fade-in" />
            <aside className="relative flex h-full w-full max-w-lg flex-col overflow-y-auto bg-white shadow-2xl animate-in slide-in-from-right duration-200">
                {/* Identity */}
                <div className="flex items-start gap-5 border-b-2 border-charcoal p-6 md:p-8">
                    <Avatar r={r} className="h-24 w-20 shrink-0" />
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em]">
                            <span className={`h-2 w-2 rounded-full ${STATE[s].dot}`} />{STATE[s].label}
                        </div>
                        <h2 className="mt-2 font-heading text-3xl font-black leading-tight tracking-tight">{r.name}</h2>
                        <p className="mt-1 truncate text-sm text-charcoal/50">{r.event.title}</p>
                    </div>
                    <button onClick={onClose} aria-label="Close" className="-mr-2 -mt-2 rounded-full p-2 text-charcoal/40 hover:bg-light-grey hover:text-charcoal">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex-1 space-y-8 p-6 md:p-8">
                    {/* Payment */}
                    {p && (
                        <section>
                            <h3 className="text-[11px] font-semibold uppercase tracking-[0.25em] text-charcoal/40">Payment</h3>
                            <div className="mt-3 flex items-baseline justify-between">
                                <span className="font-heading text-4xl font-black tabular-nums tracking-tight">{inr(p.amount)}</span>
                                {r.discountCode && (
                                    <span className="text-sm text-charcoal/55">
                                        <span className="font-mono font-semibold text-charcoal">{r.discountCode.code}</span> −{inr(r.discountAmount ?? 0)}
                                    </span>
                                )}
                            </div>
                            <dl className="mt-4 divide-y divide-charcoal/10 border-y border-charcoal/10 text-sm">
                                {p.upiUtr && <KV k="UTR" v={p.upiUtr} mono onCopy={() => copy(p.upiUtr!, 'UTR')} />}
                                {r.referenceCode && <KV k="Reference" v={r.referenceCode} mono onCopy={() => copy(r.referenceCode!, 'Reference')} />}
                                {p.submittedAt && <KV k="Submitted" v={when(p.submittedAt)} />}
                                {p.verifiedAt && <KV k="Verified" v={when(p.verifiedAt)} />}
                                {p.failureReason && s === 'rejected' && <KV k="Rejected" v={p.failureReason} />}
                                {!p.upiUtr && s === 'waiting' && <KV k="UTR" v="Not given" />}
                            </dl>
                            {s === 'incomplete' && (
                                <p className="mt-3 text-xs leading-relaxed text-charcoal/55">
                                    No payment screenshot yet. Ask the player to finish the form on the event page, or approve
                                    only if you already have the money.
                                </p>
                            )}
                            {p.proofUrl && (
                                <a href={p.proofUrl} target="_blank" rel="noopener noreferrer" className="group mt-4 block overflow-hidden rounded-xl border border-charcoal/10 bg-light-grey">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={p.proofUrl} alt="Payment screenshot" className="max-h-[28rem] w-full object-contain" />
                                    <span className="flex items-center justify-between border-t border-charcoal/10 bg-white px-4 py-2.5 text-xs font-semibold">
                                        Payment screenshot <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                    </span>
                                </a>
                            )}
                        </section>
                    )}

                    {/* Player */}
                    <section>
                        <h3 className="text-[11px] font-semibold uppercase tracking-[0.25em] text-charcoal/40">Player</h3>
                        <dl className="mt-3 divide-y divide-charcoal/10 border-y border-charcoal/10 text-sm">
                            {details.filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => (
                                <KV key={k} k={k} v={v} mono={k === 'Phone'} onCopy={k === 'Phone' ? () => copy(r.phone, 'Phone') : undefined} />
                            ))}
                        </dl>
                        {a.experience && <p className="mt-4 text-sm leading-relaxed text-charcoal/70">“{a.experience}”</p>}
                        {r.photoUrl && (
                            <a href={r.photoUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-charcoal/55 hover:text-charcoal">
                                Full photo <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                        )}
                    </section>
                </div>

                {/* Actions */}
                <footer className="sticky bottom-0 space-y-3 border-t border-charcoal/10 bg-white p-6 md:px-8">
                    {confirming === 'approve' ? (
                        <ConfirmBox
                            text={`Check your bank first: is ${inr(p?.amount ?? 0)} from ${r.name} there${p?.upiUtr ? ` (UTR ${p.upiUtr})` : ''}? Approving confirms ${r.name.split(' ')[0]} and puts their player card on the league page.`}
                            yes={`Yes, approve ${r.name.split(' ')[0]}`} busy={busy}
                            onYes={() => verify('approve')} onNo={() => setConfirming(null)} />
                    ) : confirming === 'unapprove' ? (
                        <ConfirmBox text={`Take ${r.name} off the players page? They go back to "Waiting for your OK" and you can approve again later.`}
                            yes="Take off the page" danger busy={busy}
                            onYes={() => verify('unapprove')} onNo={() => setConfirming(null)} />
                    ) : confirming === 'reject' ? (
                        <div className="space-y-3">
                            <label className="block text-xs font-semibold text-charcoal/60">Reason (the player sees this)</label>
                            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} maxLength={300}
                                className="w-full rounded-xl border border-charcoal/15 p-3 text-sm outline-none focus:border-charcoal" />
                            <div className="flex gap-2">
                                <button disabled={busy || reason.trim().length < 3} onClick={() => verify('reject')}
                                    className="flex-1 rounded-full bg-red-600 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50">
                                    {busy ? 'Rejecting…' : 'Reject payment'}
                                </button>
                                <button onClick={() => setConfirming(null)} className="rounded-full px-5 text-sm font-semibold text-charcoal/60 hover:text-charcoal">Back</button>
                            </div>
                        </div>
                    ) : confirming === 'cancel' ? (
                        <ConfirmBox text={`Cancel ${r.name}'s registration? They'll be removed from the players page.`}
                            yes="Cancel registration" danger busy={busy}
                            onYes={() => setStatus('CANCELLED', 'Registration cancelled')} onNo={() => setConfirming(null)} />
                    ) : confirming === 'delete' ? (
                        <ConfirmBox text={`Delete ${r.name}'s registration and payment record for good? This can't be undone.`}
                            yes="Delete permanently" danger busy={busy} onYes={remove} onNo={() => setConfirming(null)} />
                    ) : (
                        <>
                            <div className="flex gap-2">
                                {canApprove ? (
                                    <button onClick={() => setConfirming('approve')}
                                        className="flex-1 rounded-full bg-emerald-600 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-700">
                                        ✓ Yes, approve
                                    </button>
                                ) : s === 'cancelled' ? (
                                    <button disabled={busy} onClick={() => setStatus('PENDING', 'Registration restored')}
                                        className="flex-1 rounded-full border-2 border-charcoal py-3 text-sm font-bold transition hover:bg-charcoal hover:text-white">
                                        Restore registration
                                    </button>
                                ) : null}
                                <a href={whatsappLink(r, s)} target="_blank" rel="noopener noreferrer"
                                    className={`inline-flex items-center justify-center gap-2 rounded-full border-2 border-charcoal/15 px-5 py-3 text-sm font-bold transition hover:border-charcoal ${!canApprove && s !== 'cancelled' ? 'flex-1' : ''}`}>
                                    <MessageCircle className="h-4 w-4" /> WhatsApp
                                </a>
                            </div>
                            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-charcoal/45">
                                {s === 'waiting' && <button onClick={() => setConfirming('reject')} className="hover:text-red-600">Reject</button>}
                                {s === 'approved' && <button onClick={() => setConfirming('unapprove')} className="hover:text-red-600">Take off the page</button>}
                                {s !== 'cancelled' && <button onClick={() => setConfirming('cancel')} className="hover:text-red-600">Cancel registration</button>}
                                <button onClick={() => setConfirming('delete')} className="hover:text-red-600">Delete</button>
                            </div>
                        </>
                    )}
                </footer>
            </aside>
        </div>
    );
}

function KV({ k, v, mono, onCopy }: { k: string; v: React.ReactNode; mono?: boolean; onCopy?: () => void }) {
    return (
        <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-charcoal/45">{k}</dt>
            <dd className={`flex min-w-0 items-center gap-2 text-right font-semibold ${mono ? 'font-mono tabular-nums' : ''}`}>
                <span className="truncate">{v}</span>
                {onCopy && (
                    <button onClick={onCopy} aria-label={`Copy ${k}`} className="text-charcoal/30 hover:text-charcoal">
                        <Copy className="h-3.5 w-3.5" />
                    </button>
                )}
            </dd>
        </div>
    );
}

function ConfirmBox({ text, yes, onYes, onNo, busy, danger }: {
    text: string; yes: string; onYes: () => void; onNo: () => void; busy: boolean; danger?: boolean;
}) {
    return (
        <div className="space-y-3">
            <p className="text-sm leading-relaxed text-charcoal/75">{text}</p>
            <div className="flex gap-2">
                <button disabled={busy} onClick={onYes}
                    className={`flex-1 rounded-full py-3.5 text-sm font-bold text-white transition disabled:opacity-50 ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}>
                    {busy ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : yes}
                </button>
                <button onClick={onNo} className="rounded-full px-5 text-sm font-semibold text-charcoal/60 hover:text-charcoal">Back</button>
            </div>
        </div>
    );
}
