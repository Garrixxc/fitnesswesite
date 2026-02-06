'use client';

import { useState, useCallback, useEffect } from 'react';
import { EventCalendar } from './EventCalendar';
import { EventFilters, defaultFilters, type EventFiltersState } from './EventFilters';
import { EventsGrid } from './EventsGrid';
import type { EventCardData } from './EventCard';
import type { CalendarEvent } from './EventCalendar';

function toDateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function toLocalDateString(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildQuery(filters: EventFiltersState, selectedDate: Date | null, dateFrom: Date, dateTo: Date) {
  const p = new URLSearchParams();
  if (filters.sport) p.set('sport', filters.sport);
  if (filters.city) p.set('city', filters.city);
  if (filters.price !== 'all') p.set('price', filters.price);
  if (filters.eventType) p.set('eventType', filters.eventType);
  if (filters.difficulty) p.set('difficulty', filters.difficulty);
  if (filters.raceMood) p.set('raceMood', filters.raceMood);
  if (selectedDate) {
    p.set('date', toLocalDateString(selectedDate));
  } else {
    p.set('dateFrom', toLocalDateString(dateFrom));
    p.set('dateTo', toLocalDateString(dateTo));
  }
  return p.toString();
}

function toCardData(e: CalendarEvent): EventCardData {
  return {
    id: e.id,
    slug: e.slug,
    title: e.title,
    sport: e.sport,
    startDate: e.startDate,
    city: e.city ?? null,
    coverImage: e.coverImage ?? null,
    images: Array.isArray(e.images) ? e.images : [],
    organizerWebsiteUrl: e.organizerWebsiteUrl ?? null,
    registrationTypes: e.registrationTypes ?? [],
  };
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
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchEvents = useCallback(() => {
    setLoading(true);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
    const end = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0);
    const dateFrom = start < today ? today : start;
    const dateTo = end;
    const q = buildQuery(filters, selectedDate, dateFrom, dateTo);
    fetch(`/api/events?${q}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.events) {
          setFetchError(data.error || 'Failed to fetch events');
          setEvents([]);
          return;
        }
        setFetchError(null);
        setEvents(data.events);
        const citySet = new Set<string>();
        (data.events as { city?: string | null }[]).forEach((e) => {
          if (e?.city) citySet.add(e.city);
        });
        setCities(Array.from(citySet).sort());
      })
      .catch((err) => {
        setFetchError(err instanceof Error ? err.message : 'Failed to load events');
        setEvents([]);
      })
      .finally(() => setLoading(false));
  }, [filters, selectedDate, calendarMonth]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const eventsByDate: Record<string, CalendarEvent[]> = {};
  events.forEach((e) => {
    if (!e?.id || !e?.startDate) return;
    const key = toDateKey(new Date(e.startDate));
    if (!eventsByDate[key]) eventsByDate[key] = [];
    eventsByDate[key].push({
      ...e,
      images: Array.isArray(e.images) ? e.images : [],
      organizerWebsiteUrl: e.organizerWebsiteUrl ?? null,
    });
  });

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

  const cardEvents: EventCardData[] = events.map((e) => toCardData({
    ...e,
    images: Array.isArray(e.images) ? e.images : [],
    organizerWebsiteUrl: e.organizerWebsiteUrl ?? null,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      {/* Section header */}
      <header className="text-center">
        <h1 className="text-3xl font-bold tracking-tight text-charcoal md:text-4xl lg:text-5xl">
          Discover <span className="font-handwriting text-4xl text-charcoal md:text-5xl">Events</span>
        </h1>
        <p className="mt-1 font-handwriting text-xl text-charcoal/80 md:text-2xl">
          Find Your Movement
        </p>
        <div className="mx-auto mt-2 h-0.5 w-16 rounded-full bg-charcoal/20" aria-hidden />
      </header>

      {fetchError && (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <p className="font-medium">Could not load events</p>
          <p className="mt-1">{fetchError}</p>
          {fetchError.includes('prisma migrate') && (
            <p className="mt-2 text-xs">Run: npx prisma migrate deploy</p>
          )}
        </div>
      )}

      {/* Calendar as filter - glassy, rounded */}
      <section className="mt-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white to-light-grey/80 p-4 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.08)] ring-1 ring-charcoal/5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-charcoal/60">
                Pick a date
              </h2>
              {selectedDate && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(null)}
                  className="mt-1 text-sm font-medium text-charcoal/70 underline hover:text-charcoal"
                >
                  Clear date filter
                </button>
              )}
            </div>
          </div>
          <EventCalendar
            selectedDate={selectedDate}
            onSelectDate={handleSelectDate}
            onMonthChange={(month) => setCalendarMonth(month)}
            eventsByDate={eventsByDate}
            loading={loading}
          />
        </div>
      </section>

      {/* Filters - floating pill style */}
      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-charcoal/60">
          Filters
        </h2>
        <div className="flex flex-wrap gap-2 rounded-2xl bg-white/80 py-2">
          <EventFilters filters={filters} onChange={setFilters} cities={cities} />
        </div>
      </section>

      {/* Motivational tag + Event grid */}
      <section className="mt-10">
        <p className="mb-6 text-center font-medium text-charcoal/70">
          Your Next Challenge Awaits
        </p>
        <EventsGrid events={cardEvents} loading={loading} />
      </section>
    </div>
  );
}
