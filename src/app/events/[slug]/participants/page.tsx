import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { Download, Users, CheckCircle2, Clock, XCircle } from 'lucide-react';
import Link from 'next/link';

interface ParticipantsPageProps {
    params: Promise<{
        slug: string;
    }>;
}

export default async function ParticipantsPage(props: ParticipantsPageProps) {
    const params = await props.params;
    const session = await auth();

    if (!session?.user) {
        redirect('/signin?callbackUrl=/events/' + params.slug + '/participants');
    }

    const event = await prisma.event.findUnique({
        where: { slug: params.slug },
        include: {
            registrations: {
                include: {
                    registrationOption: true,
                },
                orderBy: {
                    createdAt: 'desc',
                },
            },
            organizer: true,
        },
    });

    if (!event) {
        redirect('/events');
    }

    // Check access: must be event creator or admin
    const isOrganizer = event.organizerId === session.user.id;
    const isAdmin = (session.user as any).role === 'ADMIN';

    if (!isOrganizer && !isAdmin) {
        redirect(`/events/${params.slug}`);
    }

    const confirmedCount = event.registrations.filter(r => r.status === 'CONFIRMED').length;
    const pendingCount = event.registrations.filter(r => r.status === 'PENDING').length;
    const cancelledCount = event.registrations.filter(r => r.status === 'CANCELLED').length;

    return (
        <div className="min-h-screen bg-warm-beige/20">
            <div className="mx-auto max-w-7xl px-6 py-12">
                {/* Header */}
                <div className="mb-8">
                    <Link
                        href={`/events/${params.slug}`}
                        className="mb-4 inline-block text-sm font-semibold text-charcoal/60 hover:text-charcoal transition-colors"
                    >
                        ← Back to Event
                    </Link>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-charcoal md:text-4xl">
                                {event.title}
                            </h1>
                            <p className="mt-2 text-charcoal/60">
                                Participant Management
                            </p>
                        </div>
                        <a
                            href={`/api/events/${params.slug}/participants/export`}
                            download
                            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl hover:-translate-y-0.5"
                        >
                            <Download className="h-4 w-4" />
                            Export CSV
                        </a>
                    </div>
                </div>

                {/* Stats */}
                <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-charcoal/10 bg-white p-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-charcoal/5">
                                <Users className="h-6 w-6 text-charcoal" />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-charcoal/50">
                                    Total
                                </p>
                                <p className="text-2xl font-bold text-charcoal">
                                    {event.registrations.length}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10">
                                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700/70">
                                    Confirmed
                                </p>
                                <p className="text-2xl font-bold text-emerald-700">
                                    {confirmedCount}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-500/10">
                                <Clock className="h-6 w-6 text-yellow-600" />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-yellow-700/70">
                                    Pending
                                </p>
                                <p className="text-2xl font-bold text-yellow-700">
                                    {pendingCount}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10">
                                <XCircle className="h-6 w-6 text-red-600" />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-red-700/70">
                                    Cancelled
                                </p>
                                <p className="text-2xl font-bold text-red-700">
                                    {cancelledCount}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Participants Table */}
                <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm">
                    <h2 className="mb-6 text-xl font-bold text-charcoal">
                        Registered Participants ({event.registrations.length})
                    </h2>

                    {event.registrations.length === 0 ? (
                        <div className="rounded-2xl border border-charcoal/5 bg-warm-beige/10 p-12 text-center">
                            <Users className="mx-auto h-16 w-16 text-charcoal/20" />
                            <p className="mt-4 text-charcoal/60">
                                No registrations yet
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-charcoal/10">
                                        <th className="pb-3 text-left text-xs font-bold uppercase tracking-wider text-charcoal/50">
                                            Name
                                        </th>
                                        <th className="pb-3 text-left text-xs font-bold uppercase tracking-wider text-charcoal/50">
                                            Email
                                        </th>
                                        <th className="pb-3 text-left text-xs font-bold uppercase tracking-wider text-charcoal/50">
                                            Phone
                                        </th>
                                        <th className="pb-3 text-left text-xs font-bold uppercase tracking-wider text-charcoal/50">
                                            Category
                                        </th>
                                        <th className="pb-3 text-left text-xs font-bold uppercase tracking-wider text-charcoal/50">
                                            Status
                                        </th>
                                        <th className="pb-3 text-left text-xs font-bold uppercase tracking-wider text-charcoal/50">
                                            Registered
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {event.registrations.map((registration) => (
                                        <tr
                                            key={registration.id}
                                            className="border-b border-charcoal/5 hover:bg-light-grey/30 transition-colors"
                                        >
                                            <td className="py-4 text-sm font-semibold text-charcoal">
                                                {registration.name}
                                            </td>
                                            <td className="py-4 text-sm text-charcoal/70">
                                                {registration.email}
                                            </td>
                                            <td className="py-4 text-sm text-charcoal/70">
                                                {registration.phone}
                                            </td>
                                            <td className="py-4 text-sm text-charcoal/70">
                                                {registration.registrationOption?.name || 'General'}
                                            </td>
                                            <td className="py-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${registration.status === 'CONFIRMED'
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                            : registration.status === 'PENDING'
                                                                ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                                                                : 'bg-red-50 text-red-700 border border-red-200'
                                                        }`}
                                                >
                                                    {registration.status}
                                                </span>
                                            </td>
                                            <td className="py-4 text-sm text-charcoal/50">
                                                {new Date(registration.createdAt).toLocaleDateString('en-IN', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
