'use client';

import { useState, useCallback, useEffect } from 'react';
import { EventCalendar, type CalendarEvent } from './EventCalendar';
import { EventFilters, defaultFilters, type EventFiltersState } from './EventFilters';
import { EventsListDrawer } from './EventsListDrawer';

function toDateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function buildQuery(filters: EventFiltersState, dateFrom: Date, dateTo: Date) {
  const p = new URLSearchParams();
  if (filters.sport) p.set('sport', filters.sport);
  if (filters.city) p.set('city', filters.city);
  if (filters.dateFrom) p.set('dateFrom', filters.dateFrom);
  if (filters.dateTo) p.set('dateTo', filters.dateTo);
  if (filters.price !== 'all') p.set('price', filters.price);
  if (filters.organizer) p.set('organizer', filters.organizer);
  p.set('dateFrom', dateFrom.toISOString().slice(0, 10));
  p.set('dateTo', dateTo.toISOString().slice(0, 10));
  return p.toString();
}

export function EventsPageClient() {
  const [filters, setFilters] = useState<EventFiltersState>(defaultFilters);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [cities, setCities] = useState<string[]>([]);

  const fetchEvents = useCallback(
    async (month: Date) => {
      setLoading(true);
      const start = new Date(month.getFullYear(), month.getMonth(), 1);
      const end = new Date(month.getFullYear(), month.getMonth() + 1, 0);
      const q = buildQuery(filters, start, end);
      try {
        const res = await fetch(`/api/events?${q}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch');
        setEvents(data.events ?? []);
        const citySet = new Set<string>();
        (data.events ?? []).forEach((e: { city?: string | null }) => {
          if (e.city) citySet.add(e.city);
        });
        setCities(Array.from(citySet).sort());
      } catch {
        setEvents([]);
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    fetchEvents(calendarMonth);
  }, [calendarMonth, fetchEvents]);

  const eventsByDate: Record<string, CalendarEvent[]> = {};
  events.forEach((e) => {
    const key = toDateKey(new Date(e.startDate));
    if (!eventsByDate[key]) eventsByDate[key] = [];
    eventsByDate[key].push(e);
  });

  const selectedDateEvents = selectedDate ? eventsByDate[toDateKey(selectedDate)] ?? [] : [];

  const handleSelectDate = useCallback((date: Date) => {
    setSelectedDate((prev) => {
      const same =
        prev &&
        prev.getDate() === date.getDate() &&
        prev.getMonth() === date.getMonth() &&
        prev.getFullYear() === date.getFullYear();
      return same ? null : date;
    });
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 md:px-6">
      <header className="text-center md:text-left">
        <h1 className="text-3xl font-bold tracking-tight text-charcoal md:text-4xl lg:text-5xl">
          Discover <span className="font-handwriting text-4xl text-charcoal md:text-5xl">Events</span>
        </h1>
        <p className="mt-2 text-charcoal/70">
          Find runs, rides, swims, and more. Pick a date and join.
        </p>
      </header>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-charcoal/60">
          Filters
        </h2>
        <EventFilters filters={filters} onChange={setFilters} cities={cities} />
      </section>

      <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
        <div className="space-y-6">
          <EventCalendar
            selectedDate={selectedDate}
            onSelectDate={handleSelectDate}
            onMonthChange={(month) => setCalendarMonth(month)}
            eventsByDate={eventsByDate}
            loading={loading}
          />
        </div>
        <div className="min-h-[200px]">
          {selectedDate ? (
            <EventsListDrawer
              date={selectedDate}
              events={selectedDateEvents}
              onClose={() => setSelectedDate(null)}
              loading={false}
            />
          ) : (
            <div className="rounded-3xl border border-charcoal/10 bg-light-grey/50 p-8 text-center">
              <p className="text-charcoal/60">
                Tap a date on the calendar to see events on that day.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
