import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { Calendar, Users, Building2, TrendingUp } from 'lucide-react';

export default async function AdminDashboard() {
    const session = await auth();

    // Get stats
    const [eventsCount, expertsCount, clubsCount, registrationsCount] = await Promise.all([
        prisma.event.count(),
        prisma.expert.count(),
        prisma.club.count(),
        prisma.registration.count({ where: { status: 'CONFIRMED' } }),
    ]);

    const stats = [
        { label: 'Total Events', value: eventsCount, icon: Calendar, color: 'from-blue-500 to-cyan-500' },
        { label: 'Experts', value: expertsCount, icon: Users, color: 'from-purple-500 to-pink-500' },
        { label: 'Clubs', value: clubsCount, icon: Building2, color: 'from-orange-500 to-red-500' },
        { label: 'Registrations', value: registrationsCount, icon: TrendingUp, color: 'from-green-500 to-emerald-500' },
    ];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white">Dashboard</h1>
                <p className="mt-2 text-gray-400">
                    Welcome back, {session?.user?.name || 'Admin'}
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-400">{stat.label}</p>
                                <p className="mt-2 text-3xl font-bold text-white">{stat.value}</p>
                            </div>
                            <div className={`rounded-lg bg-gradient-to-br ${stat.color} p-3`}>
                                <stat.icon className="h-6 w-6 text-white" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                <h2 className="text-xl font-semibold text-white">Quick Actions</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <a
                        href="/admin/events"
                        className="rounded-lg border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10"
                    >
                        <Calendar className="h-8 w-8 text-blue-400" />
                        <h3 className="mt-2 font-semibold text-white">Manage Events</h3>
                        <p className="mt-1 text-sm text-gray-400">Create and edit events</p>
                    </a>
                    <a
                        href="/admin/experts"
                        className="rounded-lg border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10"
                    >
                        <Users className="h-8 w-8 text-purple-400" />
                        <h3 className="mt-2 font-semibold text-white">Manage Experts</h3>
                        <p className="mt-1 text-sm text-gray-400">Add fitness experts</p>
                    </a>
                    <a
                        href="/admin/clubs"
                        className="rounded-lg border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10"
                    >
                        <Building2 className="h-8 w-8 text-orange-400" />
                        <h3 className="mt-2 font-semibold text-white">Manage Clubs</h3>
                        <p className="mt-1 text-sm text-gray-400">Add running clubs</p>
                    </a>
                </div>
            </div>
        </div>
    );
}
