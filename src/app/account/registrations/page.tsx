import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Calendar, MapPin, CheckCircle, Clock, XCircle, Hash } from 'lucide-react';

export default async function MyRegistrationsPage() {
    const session = await auth();

    if (!session?.user?.email) {
        redirect('/signin?callbackUrl=/account/registrations');
    }

    // Get user
    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
    });

    if (!user) {
        redirect('/signin');
    }

    // Get all registrations
    const registrations = await prisma.registration.findMany({
        where: { userId: user.id },
        include: {
            event: true,
            registrationOption: true,
            payment: true,
        },
        orderBy: { createdAt: 'desc' },
    });

    const upcomingRegistrations = registrations.filter(
        (reg) => new Date(reg.event.startDate) > new Date()
    );
    const pastRegistrations = registrations.filter(
        (reg) => new Date(reg.event.startDate) <= new Date()
    );

    const statusColors = {
        PENDING: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-400',
        CONFIRMED: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
        CANCELLED: 'border-red-500/30 bg-red-500/10 text-red-400',
        WAITLISTED: 'border-blue-500/30 bg-blue-500/10 text-blue-400',
    };

    const statusIcons = {
        PENDING: Clock,
        CONFIRMED: CheckCircle,
        CANCELLED: XCircle,
        WAITLISTED: Clock,
    };

    return (
        <div className="min-h-screen bg-[rgb(9,15,25)] text-white">
            <div className="mx-auto max-w-7xl px-6 py-12">
                <h1 className="text-4xl font-extrabold">My Registrations</h1>
                <p className="mt-2 text-white/60">View and manage your event registrations</p>

                {/* Upcoming Registrations */}
                <section className="mt-12">
                    <h2 className="text-2xl font-bold">Upcoming Events</h2>

                    {upcomingRegistrations.length === 0 ? (
                        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-12 text-center">
                            <div className="text-6xl mb-4">📅</div>
                            <h3 className="text-xl font-semibold">No upcoming registrations</h3>
                            <p className="mt-2 text-white/60">
                                Browse events and register to see them here
                            </p>
                            <Link
                                href="/events"
                                className="mt-6 inline-block rounded-xl bg-indigo-500 px-6 py-3 font-semibold text-white hover:bg-indigo-400"
                            >
                                Browse Events
                            </Link>
                        </div>
                    ) : (
                        <div className="mt-6 space-y-4">
                            {upcomingRegistrations.map((registration) => {
                                const StatusIcon = statusIcons[registration.status as keyof typeof statusIcons];
                                return (
                                    <div
                                        key={registration.id}
                                        className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/50 to-slate-900/50 p-6"
                                    >
                                        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-start gap-4">
                                                    <div className="flex-1">
                                                        <Link
                                                            href={`/events/${registration.event.slug}`}
                                                            className="text-xl font-bold hover:text-indigo-400"
                                                        >
                                                            {registration.event.title}
                                                        </Link>

                                                        {registration.registrationType && (
                                                            <div className="mt-1 text-sm text-white/60">
                                                                {registration.registrationType.name}
                                                            </div>
                                                        )}

                                                        <div className="mt-3 flex flex-wrap gap-4 text-sm text-white/60">
                                                            <div className="flex items-center gap-2">
                                                                <Calendar className="h-4 w-4" />
                                                                {new Date(registration.event.startDate).toLocaleDateString('en-IN', {
                                                                    day: 'numeric',
                                                                    month: 'short',
                                                                    year: 'numeric',
                                                                })}
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <MapPin className="h-4 w-4" />
                                                                {registration.event.city}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <div
                                                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${statusColors[registration.status as keyof typeof statusColors]
                                                        }`}
                                                >
                                                    <StatusIcon className="h-4 w-4" />
                                                    {registration.status}
                                                </div>

                                                {registration.payment && (
                                                    <div className="text-right">
                                                        <div className="text-sm text-white/60">Amount Paid</div>
                                                        <div className="text-lg font-bold text-indigo-400">
                                                            ₹{registration.payment.amount.toLocaleString()}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {registration.bibNumber && (
                                            <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">
                                                <div className="flex items-center gap-2">
                                                    <Hash className="h-4 w-4 text-white/60" />
                                                    <div className="text-sm text-white/60">Bib Number</div>
                                                </div>
                                                <div className="text-2xl font-bold text-indigo-400">
                                                    {registration.bibNumber}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Past Registrations */}
                {pastRegistrations.length > 0 && (
                    <section className="mt-16">
                        <h2 className="text-2xl font-bold">Past Events</h2>

                        <div className="mt-6 space-y-4">
                            {pastRegistrations.map((registration) => {
                                const StatusIcon = statusIcons[registration.status as keyof typeof statusIcons];
                                return (
                                    <div
                                        key={registration.id}
                                        className="rounded-2xl border border-white/10 bg-white/5 p-6 opacity-75"
                                    >
                                        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                                            <div className="flex-1">
                                                <Link
                                                    href={`/events/${registration.event.slug}`}
                                                    className="text-lg font-bold hover:text-indigo-400"
                                                >
                                                    {registration.event.title}
                                                </Link>

                                                {registration.registrationOption && (
                                                    <div className="mt-1 text-sm text-white/60">
                                                        {registration.registrationOption.name}
                                                    </div>
                                                )}

                                                <div className="mt-2 flex gap-4 text-sm text-white/60">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="h-4 w-4" />
                                                        {new Date(registration.event.startDate).toLocaleDateString('en-IN', {
                                                            day: 'numeric',
                                                            month: 'short',
                                                            year: 'numeric',
                                                        })}
                                                    </div>
                                                </div>
                                            </div>

                                            <div
                                                className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${statusColors[registration.status as keyof typeof statusColors]
                                                    }`}
                                            >
                                                <StatusIcon className="h-4 w-4" />
                                                {registration.status}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}
