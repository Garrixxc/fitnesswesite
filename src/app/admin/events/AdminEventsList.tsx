'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar, MapPin, Users, Plus, Pencil, Search, AlertCircle, Archive } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { DeleteButton } from '@/components/admin/DeleteButton';
import { SPORT_LABELS } from '@/lib/events-constants';
import type { Sport } from '@/generated/client';
import { useRequirePhoneVerified } from '@/hooks/useRequirePhoneVerified';

type EventStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

type EventRow = {
  id: string;
  slug: string;
  title: string;
  sport: Sport;
  startDate: string | Date;
  location: string;
  city: string | null;
  status: EventStatus;
  deletedAt: string | Date | null;
  featured: boolean;
  registrationMode: 'INTERNAL' | 'EXTERNAL';
  description: string | null;
  _count: { registrations: number };
};

export default function AdminEventsList({ events }: { events: EventRow[] }) {
  const [search, setSearch] = useState('');
  const router = useRouter();
  const { requirePhone, PhoneVerificationUI } = useRequirePhoneVerified();

  const filtered = search.trim()
    ? events.filter(
      (e) =>
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        (e.location && e.location.toLowerCase().includes(search.toLowerCase())) ||
        (e.city && e.city.toLowerCase().includes(search.toLowerCase()))
    )
    : events;

  return (
    <>
      {PhoneVerificationUI}
      <AdminHeader title="Events" description="Create and manage events across the platform" />

      <div className="space-y-6 bg-light-grey-alt p-6 md:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/50" />
            <input
              type="text"
              placeholder="Search by title, location, city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-charcoal/10 bg-white py-2.5 pl-10 pr-4 text-charcoal placeholder:text-charcoal/50 outline-none focus:border-charcoal/30"
            />
          </div>
          <button
            onClick={() => requirePhone(() => router.push('/events/create'))}
            className="btn-primary-ac inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm"
          >
            <Plus className="h-5 w-5" />
            New Event
          </button>
        </div>

        <p className="text-sm text-charcoal/70">
          {filtered.length} {filtered.length === 1 ? 'event' : 'events'}
          {search.trim() ? ` matching "${search}"` : ''}
        </p>

        {filtered.length === 0 ? (
          <div className="flex min-h-[360px] flex-col items-center justify-center rounded-3xl border border-charcoal/10 bg-white p-12 text-center shadow-sm">
            <Calendar className="h-14 w-14 text-charcoal/40" />
            <h3 className="mt-4 text-lg font-semibold text-charcoal">
              {events.length === 0 ? 'No events yet' : 'No matches'}
            </h3>
            <p className="mt-2 text-sm text-charcoal/70">
              {events.length === 0 ? 'Create an event to see it here' : 'Try a different search'}
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-charcoal/10 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-charcoal/10 bg-light-grey/50">
                    <th className="px-6 py-4 font-semibold text-charcoal">Event</th>
                    <th className="px-6 py-4 font-semibold text-charcoal">Sport</th>
                    <th className="px-6 py-4 font-semibold text-charcoal">Date</th>
                    <th className="px-6 py-4 font-semibold text-charcoal">Regs</th>
                    <th className="px-6 py-4 font-semibold text-charcoal">Status</th>
                    <th className="w-0 px-6 py-4" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((event) => (
                    <tr
                      key={event.id}
                      className={`border-b border-charcoal/5 transition-colors hover:bg-light-grey/30 ${event.deletedAt ? 'opacity-50 grayscale' : ''}`}
                    >
                      <td className="px-6 py-4">
                        <Link
                          href={`/events/${event.slug}`}
                          className="font-semibold text-charcoal hover:underline line-clamp-1"
                        >
                          {event.title}
                        </Link>
                        {event.deletedAt && (
                          <span className="text-[10px] font-black text-red-600 uppercase">Deleted</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-charcoal/80 whitespace-nowrap">
                        {SPORT_LABELS[event.sport]}
                      </td>
                      <td className="px-6 py-4 text-charcoal/80 whitespace-nowrap">
                        {new Date(event.startDate).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: '2-digit',
                        })}
                      </td>
                      <td className="px-6 py-4 text-charcoal/80 text-center">
                        {event.registrationMode === 'EXTERNAL' ? (
                          <span className="text-[10px] font-bold text-charcoal/30 uppercase tracking-tight">Ext</span>
                        ) : (
                          event._count.registrations
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase transition-colors ${event.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-800' :
                            event.status === 'DRAFT' ? 'bg-amber-100 text-amber-800' : 'bg-charcoal/10 text-charcoal/60'
                            }`}
                        >
                          {event.status}
                        </span>
                        {event.featured && (
                          <span className="ml-1.5 inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-primary">
                            ★
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => requirePhone(() => router.push(`/events/${event.slug}/edit`))}
                            className="rounded-lg border border-charcoal/15 p-2 text-charcoal transition-colors hover:bg-light-grey"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <DeleteButton
                            id={event.id}
                            endpoint="/api/admin/events"
                            itemName={event.title}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
