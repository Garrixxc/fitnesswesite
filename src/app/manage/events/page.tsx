import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { ManageHeader } from '@/components/manage/ManageHeader';
import { Plus, Users, MapPin, Calendar as CalendarIcon, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default async function ManageEventsPage() {
    const session = await auth();

    const user = await prisma.user.findUnique({
        where: { email: session!.user!.email! },
    });

    const events = await prisma.event.findMany({
        where: { organizerId: user!.id },
        select: {
            id: true,
            slug: true,
            title: true,
            status: true,
            startDate: true,
            location: true,
            registrationMode: true,
            _count: {
                select: { registrations: true }
            }
        },
        orderBy: { startDate: 'desc' }
    });

    return (
        <>
            <ManageHeader
                title="My Events"
                description="Manage your races and fitness events"
            >
                <Link href="/admin/events/new" className="btn-primary-ac flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    <span>New Event</span>
                </Link>
            </ManageHeader>

            <div className="p-8">
                <div className="grid gap-6">
                    {events.map((event) => (
                        <div key={event.id} className="bg-white rounded-2xl border border-charcoal/10 shadow-sm overflow-hidden flex flex-col md:flex-row">
                            <div className="p-6 flex-1">
                                <div className="flex items-start justify-between mb-2">
                                    <h3 className="font-heading text-xl font-extrabold text-charcoal">{event.title}</h3>
                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${event.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-700' :
                                        event.status === 'DRAFT' ? 'bg-amber-100 text-amber-700' : 'bg-charcoal/10 text-charcoal/60'
                                        }`}>
                                        {event.status}
                                    </span>
                                </div>

                                <div className="grid gap-2 text-sm text-charcoal/60 mb-4">
                                    <div className="flex items-center gap-2">
                                        <CalendarIcon className="h-4 w-4" />
                                        <span>{event.startDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4" />
                                        <span>{event.location}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Users className="h-4 w-4" />
                                        <span className="font-bold text-charcoal">{event._count.registrations} registrations</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <span className={`text-xs font-semibold px-2 py-1 rounded-md ${event.registrationMode === 'INTERNAL' ? 'bg-primary/10 text-primary' : 'bg-amber-100 text-amber-700'
                                        }`}>
                                        {event.registrationMode === 'INTERNAL' ? 'Internal Registration' : 'External Redirect'}
                                    </span>
                                </div>
                            </div>

                            <div className="bg-light-grey/30 border-t md:border-t-0 md:border-l border-charcoal/10 p-4 md:w-64 flex md:flex-col gap-2 justify-center">
                                <Link
                                    href={`/events/${event.slug}`}
                                    target="_blank"
                                    className="flex-1 flex items-center justify-center gap-2 text-sm font-bold text-charcoal/70 bg-white border border-charcoal/10 rounded-xl px-4 py-2.5 hover:bg-white/80 transition-all shadow-sm"
                                >
                                    <ExternalLink className="h-4 w-4" />
                                    View Public
                                </Link>
                                <Link
                                    href={`/manage/events/${event.slug}/registrations`}
                                    className="flex-1 flex items-center justify-center gap-2 text-sm font-bold text-white bg-charcoal rounded-xl px-4 py-2.5 hover:shadow-lg transition-all shadow-md"
                                >
                                    <Users className="h-4 w-4" />
                                    Participants
                                </Link>
                                {/* We'll add Edit link once we decide the path */}
                            </div>
                        </div>
                    ))}

                    {events.length === 0 && (
                        <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-charcoal/10">
                            <CalendarIcon className="h-16 w-16 text-charcoal/20 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-charcoal">Host Your First Event</h3>
                            <p className="text-charcoal/60 mt-2 mb-8 max-w-sm mx-auto">Create a race, workshop, or meetup and manage registrations all in one place.</p>
                            <Link href="/admin/events/new" className="btn-primary-ac inline-flex items-center gap-2">
                                <Plus className="h-5 w-5" />
                                <span>Create Event</span>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
