import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Calendar, MapPin, Users, Plus, Pencil, Trash2 } from 'lucide-react';
import { DeleteEventButton } from './DeleteEventButton';

export default async function AdminEventsPage() {
    const events = await prisma.event.findMany({
        include: {
            _count: {
                select: { registrations: true },
            },
        },
        orderBy: { startDate: 'desc' },
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Events Management</h1>
                    <p className="mt-2 text-gray-400">Create and manage fitness events</p>
                </div>
                <Link
                    href="/admin/events/new"
                    className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-2 font-semibold text-white hover:from-blue-600 hover:to-cyan-600"
                >
                    <Plus className="h-5 w-5" />
                    New Event
                </Link>
            </div>

            {/* Events List */}
            {events.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-white/5 p-12 text-center backdrop-blur-sm">
                    <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-4 text-lg font-semibold text-white">No events yet</h3>
                    <p className="mt-2 text-gray-400">Get started by creating your first event</p>
                    <Link
                        href="/admin/events/new"
                        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 font-semibold text-white hover:bg-blue-600"
                    >
                        <Plus className="h-5 w-5" />
                        Create Event
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6">
                    {events.map((event) => (
                        <div
                            key={event.id}
                            className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-colors hover:bg-white/10"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3">
                                        <h3 className="text-xl font-semibold text-white">{event.title}</h3>
                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${event.status === 'PUBLISHED'
                                                ? 'bg-green-500/20 text-green-400'
                                                : event.status === 'DRAFT'
                                                    ? 'bg-yellow-500/20 text-yellow-400'
                                                    : 'bg-red-500/20 text-red-400'
                                            }`}>
                                            {event.status}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-400">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            {new Date(event.startDate).toLocaleDateString('en-IN', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric',
                                            })}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <MapPin className="h-4 w-4" />
                                            {event.location}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Users className="h-4 w-4" />
                                            {event._count.registrations} registrations
                                        </div>
                                    </div>

                                    {event.description && (
                                        <p className="mt-3 line-clamp-2 text-gray-400">{event.description}</p>
                                    )}
                                </div>

                                <div className="flex gap-2">
                                    <Link
                                        href={`/admin/events/${event.id}/edit`}
                                        className="rounded-lg border border-white/10 bg-white/5 p-2 text-white transition-colors hover:bg-white/10"
                                    >
                                        <Pencil className="h-5 w-5" />
                                    </Link>
                                    <DeleteEventButton eventId={event.id} eventTitle={event.title} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
