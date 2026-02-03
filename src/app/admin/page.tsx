// Force Vercel redeploy - Prisma client regeneration
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { Calendar, Users, Building2, Award, DollarSign, TrendingUp } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { StatCard } from '@/components/admin/StatCard';
import Link from 'next/link';

export default async function AdminDashboard() {
    const session = await auth();

    // Get stats
    const [eventsCount, expertsCount, clubsCount, registrationsCount] = await Promise.all([
        prisma.event.count(),
        prisma.expert.count(),
        prisma.club.count(),
        prisma.registration.count(),
    ]);

    // Get recent events
    const recentEvents = await prisma.event.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
            _count: {
                select: { registrations: true },
            },
        },
    });

    return (
        <>
            <AdminHeader
                title="Dashboard"
                description={`Welcome back, ${session?.user?.name || 'Admin'}`}
            />

            <div className="space-y-8 p-8">
                {/* Stats Grid */}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        title="Total Events"
                        value={eventsCount}
                        icon={Calendar}
                        color="primary"
                        trend={{ value: 12, isPositive: true }}
                    />
                    <StatCard
                        title="Total Registrations"
                        value={registrationsCount}
                        icon={Users}
                        color="accent"
                        trend={{ value: 8, isPositive: true }}
                    />
                    <StatCard
                        title="Experts"
                        value={expertsCount}
                        icon={Award}
                        color="green"
                    />
                    <StatCard
                        title="Clubs"
                        value={clubsCount}
                        icon={Building2}
                        color="blue"
                    />
                </div>

                {/* Recent Events */}
                <div className="card-glass p-6">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h2 className="font-heading text-xl font-bold text-white">Recent Events</h2>
                            <p className="mt-1 text-sm text-text-muted">Latest created events</p>
                        </div>
                        <Link
                            href="/admin/events"
                            className="rounded-xl bg-primary/20 px-4 py-2 text-sm font-medium text-primary-300 transition-all hover:bg-primary/30"
                        >
                            View All
                        </Link>
                    </div>

                    <div className="space-y-3">
                        {recentEvents.length === 0 ? (
                            <p className="py-8 text-center text-text-muted">No events yet</p>
                        ) : (
                            recentEvents.map((event) => (
                                <Link
                                    key={event.id}
                                    href={`/admin/events/${event.id}/edit`}
                                    className="flex items-center justify-between rounded-xl border border-card-border bg-card-bg p-4 transition-all hover:bg-card-border"
                                >
                                    <div className="flex-1">
                                        <h3 className="font-medium text-white">{event.title}</h3>
                                        <p className="mt-1 text-sm text-text-muted">
                                            {new Date(event.startDate).toLocaleDateString('en-IN', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric',
                                            })}
                                            {' • '}
                                            {event.location}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <p className="text-sm text-text-muted">Registrations</p>
                                            <p className="font-semibold text-white">{event._count.registrations}</p>
                                        </div>
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${event.published
                                                    ? 'bg-green-500/20 text-green-400'
                                                    : 'bg-gray-500/20 text-gray-400'
                                                }`}
                                        >
                                            {event.published ? 'Published' : 'Draft'}
                                        </span>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="card-glass p-6">
                    <h2 className="mb-6 font-heading text-xl font-bold text-white">Quick Actions</h2>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <Link
                            href="/admin/events/new"
                            className="group rounded-xl border border-card-border bg-card-bg p-6 transition-all hover:border-primary/50 hover:bg-card-border"
                        >
                            <Calendar className="h-10 w-10 text-primary-300 transition-transform group-hover:scale-110" />
                            <h3 className="mt-4 font-heading text-lg font-semibold text-white">Create Event</h3>
                            <p className="mt-2 text-sm text-text-muted">Add a new fitness event</p>
                        </Link>

                        <Link
                            href="/admin/experts/new"
                            className="group rounded-xl border border-card-border bg-card-bg p-6 transition-all hover:border-accent/50 hover:bg-card-border"
                        >
                            <Award className="h-10 w-10 text-accent transition-transform group-hover:scale-110" />
                            <h3 className="mt-4 font-heading text-lg font-semibold text-white">Add Expert</h3>
                            <p className="mt-2 text-sm text-text-muted">Add a fitness expert</p>
                        </Link>

                        <Link
                            href="/admin/clubs/new"
                            className="group rounded-xl border border-card-border bg-card-bg p-6 transition-all hover:border-blue-500/50 hover:bg-card-border"
                        >
                            <Building2 className="h-10 w-10 text-blue-400 transition-transform group-hover:scale-110" />
                            <h3 className="mt-4 font-heading text-lg font-semibold text-white">Add Club</h3>
                            <p className="mt-2 text-sm text-text-muted">Add a running club</p>
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}
