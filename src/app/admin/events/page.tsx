import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Calendar, MapPin, Users, Plus, Pencil } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { DeleteButton } from '@/components/admin/DeleteButton';

export default async function AdminEventsPage() {
    const events = await prisma.event.findMany({
        include: {
            _count: {
                select: { registrations: true },
            },
        },
        orderBy: { createdAt: 'desc' },
    });

    return (
        <>
            <AdminHeader
                title="Events Management"
                description="Create and manage fitness events"
            />

            <div className="space-y-6 p-8">
                {/* Header Actions */}
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-text-muted">
                            {events.length} {events.length === 1 ? 'event' : 'events'} total
                        </p>
                    </div>
                    <Link
                        href="/admin/events/new"
                        className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/80 px-4 py-2.5 font-semibold text-white transition-all hover:shadow-lg hover:shadow-primary/20"
                    >
                        <Plus className="h-5 w-5" />
                        New Event
                    </Link>
                </div>

                {/* Events List */}
                {events.length === 0 ? (
                    <div className="card-glass flex min-h-[400px] flex-col items-center justify-center p-12 text-center">
                        <Calendar className="h-16 w-16 text-text-muted" />
                        <h3 className="mt-4 font-heading text-xl font-semibold text-white">No events yet</h3>
                        <p className="mt-2 text-text-muted">Get started by creating your first event</p>
                        <Link
                            href="/admin/events/new"
                            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white transition-all hover:bg-primary/90"
                        >
                            <Plus className="h-5 w-5" />
                            Create Event
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {events.map((event) => (
                            <div
                                key={event.id}
                                className="card-glass p-6 transition-all hover:bg-white/[0.03]"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3">
                                            <h3 className="font-heading text-xl font-semibold text-white">
                                                {event.title}
                                            </h3>
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${event.published
                                                        ? 'bg-green-500/20 text-green-400'
                                                        : 'bg-gray-500/20 text-gray-400'
                                                    }`}
                                            >
                                                {event.published ? 'PUBLISHED' : 'DRAFT'}
                                            </span>
                                            {event.featured && (
                                                <span className="rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold text-accent">
                                                    FEATURED
                                                </span>
                                            )}
                                        </div>

                                        <div className="mt-3 flex flex-wrap gap-4 text-sm text-text-muted">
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
                                            <p className="mt-3 line-clamp-2 text-text-muted">
                                                {event.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex gap-2">
                                        <Link
                                            href={`/admin/events/${event.id}/edit`}
                                            className="rounded-xl border border-card-border bg-card-bg p-2.5 text-white transition-all hover:bg-card-border"
                                        >
                                            <Pencil className="h-5 w-5" />
                                        </Link>
                                        <DeleteButton
                                            id={event.id}
                                            endpoint="/api/admin/events"
                                            itemName={event.title}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
