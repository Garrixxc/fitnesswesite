import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { ManageHeader } from '@/components/manage/ManageHeader';
import { Calendar, Users, TrendingUp, Plus } from 'lucide-react';
import Link from 'next/link';

export default async function ManageDashboardPage() {
    const session = await auth();

    const user = await prisma.user.findUnique({
        where: { email: session!.user!.email! },
        include: {
            _count: {
                select: {
                    organized: true,
                    registrations: true,
                }
            }
        }
    });

    // Get total registrations for ALL events owned by this user
    const events = await prisma.event.findMany({
        where: { organizerId: user!.id },
        select: {
            id: true,
            title: true,
            registrationMode: true,
            _count: {
                select: { registrations: true }
            }
        }
    });

    const totalRegistrations = events.reduce((acc, current) =>
        current.registrationMode === 'INTERNAL' ? acc + current._count.registrations : acc, 0);
    const totalEvents = user!._count.organized;

    const stats = [
        { name: 'Total Events', value: totalEvents, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-100' },
        { name: 'Total Registrations', value: totalRegistrations, icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-100' },
        { name: 'Conversion Rate', value: 'N/A', icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-100' },
    ];

    return (
        <>
            <ManageHeader
                title="Organizer Dashboard"
                description="Overview of your event performance"
            />

            <div className="p-8 space-y-8">
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {stats.map((stat) => (
                        <div key={stat.name} className="bg-white p-6 rounded-2xl border border-charcoal/10 shadow-sm flex items-center gap-4">
                            <div className={`p-3 rounded-xl ${stat.bg}`}>
                                <stat.icon className={`h-6 w-6 ${stat.color}`} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-charcoal/60 uppercase tracking-wider">{stat.name}</p>
                                <p className="text-2xl font-bold text-charcoal">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid gap-8 lg:grid-cols-2">
                    {/* Recent Events */}
                    <div className="bg-white rounded-2xl border border-charcoal/10 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-charcoal/10 flex items-center justify-between">
                            <h3 className="font-heading font-bold text-lg text-charcoal">Your Recent Events</h3>
                            <Link href="/manage/events" className="text-sm font-semibold text-primary hover:underline">View All</Link>
                        </div>
                        <div className="divide-y divide-charcoal/5">
                            {events.slice(0, 5).map((event) => (
                                <div key={event.id} className="px-6 py-4 flex items-center justify-between hover:bg-light-grey/50 transition-colors">
                                    <div>
                                        <p className="font-semibold text-charcoal truncate max-w-[200px]">{event.title}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-bold text-charcoal">
                                            {event.registrationMode === 'EXTERNAL' ? (
                                                <span className="text-charcoal/40 font-medium">External</span>
                                            ) : (
                                                `${event._count.registrations} registrations`
                                            )}
                                        </p>
                                    </div>
                                </div>
                            ))}
                            {events.length === 0 && (
                                <div className="p-12 text-center">
                                    <p className="text-charcoal/60">No events created yet.</p>
                                    <Link href="/admin/events/new" className="mt-4 btn-primary-ac inline-flex items-center gap-2">
                                        <Plus className="h-4 w-4" /> Create First Event
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="space-y-6">
                        <h3 className="font-heading font-bold text-lg text-charcoal px-2">Quick Actions</h3>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Link href="/admin/events/new" className="bg-charcoal text-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
                                <Plus className="h-8 w-8 mb-4" />
                                <h4 className="font-bold">New Event</h4>
                                <p className="text-xs text-white/70 mt-1">Ready to host your next race?</p>
                            </Link>
                            <Link href="/manage/registrations" className="bg-white border-2 border-charcoal/10 p-6 rounded-2xl shadow-sm hover:border-charcoal/30 hover:shadow-md transition-all">
                                <Users className="h-8 w-8 mb-4 text-primary" />
                                <h4 className="font-bold text-charcoal underline decoration-primary/30 underline-offset-4">Manage Attendance</h4>
                                <p className="text-xs text-charcoal/60 mt-1">Export list of participants</p>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
