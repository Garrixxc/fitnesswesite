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
        <div className="flex items-center justify-between">
          <div>
            <p className="text-charcoal/70">
              {events.length} {events.length === 1 ? 'event' : 'events'} total
            </p>
          </div>
          <Link
            href="/admin/events/new"
            className="btn-primary-ac flex items-center gap-2 text-sm"
          >
            <Plus className="h-5 w-5" />
            New Event
          </Link>
        </div>

        {events.length === 0 ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-charcoal/10 bg-white p-12 text-center shadow-sm">
            <Calendar className="h-16 w-16 text-charcoal/40" />
            <h3 className="mt-4 font-heading text-xl font-semibold text-charcoal">No events yet</h3>
            <p className="mt-2 text-charcoal/70">Get started by creating your first event</p>
            <Link
              href="/admin/events/new"
              className="btn-primary-ac mt-6 inline-flex items-center gap-2"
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
                className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm transition-colors hover:bg-light-grey/50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-heading text-xl font-semibold text-charcoal">
                        {event.title}
                      </h3>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          event.published
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-charcoal/10 text-charcoal/70'
                        }`}
                      >
                        {event.published ? 'PUBLISHED' : 'DRAFT'}
                      </span>
                      {event.featured && (
                        <span className="rounded-full bg-warm-beige px-3 py-1 text-xs font-semibold text-charcoal">
                          FEATURED
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-4 text-sm text-charcoal/70">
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
                      <p className="mt-3 line-clamp-2 text-charcoal/70">{event.description}</p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Link
                      href={`/admin/events/${event.id}/edit`}
                      className="rounded-xl border border-charcoal/20 bg-white p-2.5 text-charcoal transition-colors hover:bg-light-grey"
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
