'use client';

import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { EventCalendar } from './EventCalendar';
import { EventFilters, defaultFilters, type EventFiltersState } from './EventFilters';
import { EventsGrid } from './EventsGrid';
import { MyEventsTab } from './MyEventsTab';
import { AdminEventsTab } from './AdminEventsTab';
import type { EventCardData } from './EventCard';
import type { CalendarEvent } from './EventCalendar';

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarIcon, X, Plus } from 'lucide-react';

type TabKey = 'explore' | 'my-events' | 'admin';

function toDateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function toLocalDateString(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildQuery(filters: EventFiltersState, selectedDate: Date | null) {
  const p = new URLSearchParams();
  if (filters.sport) p.set('sport', filters.sport);
  if (filters.city) p.set('city', filters.city);
  if (filters.price !== 'all') p.set('price', filters.price);
  if (filters.eventType) p.set('eventType', filters.eventType);
  if (filters.difficulty) p.set('difficulty', filters.difficulty);
  if (filters.raceMood) p.set('raceMood', filters.raceMood);
  if (selectedDate) {
    p.set('date', toLocalDateString(selectedDate));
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
    externalRegistrationUrl: e.externalRegistrationUrl ?? null,
    registrationTypes: e.registrationTypes ?? [],
  };
}

export function EventsPageClient() {
  const { data: session, status: sessionStatus } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();

  const isLoggedIn = sessionStatus === 'authenticated';
  const isAdmin = (session?.user as any)?.role === 'ADMIN';

  const [activeTab, setActiveTab] = useState<TabKey>(() => {
    const tab = searchParams.get('tab') as TabKey;
    if (tab === 'my-events' && isLoggedIn) return 'my-events';
    if (tab === 'admin' && isAdmin) return 'admin';
    return 'explore';
  });

  // Sync state if URL changes (e.g. via Navbar link)
  useEffect(() => {
    const tab = searchParams.get('tab') as TabKey;
    if (tab === 'my-events' && isLoggedIn) setActiveTab('my-events');
    else if (tab === 'admin' && isAdmin) setActiveTab('admin');
    else if (tab === 'explore' || !tab) setActiveTab('explore');
  }, [searchParams, isLoggedIn, isAdmin]);

  const handleTabChange = (key: TabKey) => {
    setActiveTab(key);
    // Update URL without refresh
    const params = new URLSearchParams(searchParams.toString());
    if (key === 'explore') params.delete('tab');
    else params.set('tab', key);
    router.push(`/events?${params.toString()}`, { scroll: false });
  };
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
    const q = buildQuery(filters, selectedDate);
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
  }, [filters, selectedDate]);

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
      externalRegistrationUrl: e.externalRegistrationUrl ?? null,
    });
  });

  const handleSelectDate = useCallback((date: Date) => {
    setSelectedDate(date);
  }, []);

  const cardEvents: EventCardData[] = events.map((e) =>
    toCardData({
      ...e,
      images: Array.isArray(e.images) ? e.images : [],
      externalRegistrationUrl: e.externalRegistrationUrl ?? null,
    })
  );

  const tabs: { key: TabKey; label: string; show: boolean }[] = [
    { key: 'explore', label: 'Explore', show: true },
    { key: 'my-events', label: 'My Events', show: isLoggedIn },
    { key: 'admin', label: 'All Events', show: isAdmin },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
      {/* Header */}
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-charcoal md:text-6xl">
          Next <span className="font-handwriting text-primary text-5xl md:text-7xl">Challenge</span>
        </h1>
        <p className="mt-2 text-lg text-charcoal/60">Find your movement, discover your community</p>
      </header>

      {/* Tab Navigation + Create Button — only render the tab bar when there's
          actually more than one tab to switch between (i.e. logged-in users
          who have My Events / All Events). The standalone "Explore" tab was
          a no-op for logged-out visitors. */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {tabs.filter((t) => t.show).length > 1 ? (
          <div className="flex items-center gap-1 rounded-xl bg-charcoal/5 p-1">
            {tabs
              .filter((t) => t.show)
              .map((t) => (
                <button
                  key={t.key}
                  onClick={() => handleTabChange(t.key)}
                  className={`rounded-lg px-5 py-2.5 text-sm font-semibold transition-all ${activeTab === t.key
                    ? 'bg-white text-charcoal shadow-sm'
                    : 'text-charcoal/50 hover:text-charcoal/80'
                    }`}
                >
                  {t.label}
                </button>
              ))}
          </div>
        ) : (
          <div />
        )}

        {isLoggedIn && (
          <Link
            href="/events/create"
            className="inline-flex items-center gap-2 rounded-xl bg-charcoal px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-charcoal/90 hover:-translate-y-0.5"
          >
            <Plus className="h-4 w-4" />
            Create Event
          </Link>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'explore' && (
        <>
          {fetchError && (
            <div className="mb-8 rounded-2xl bg-red-50 p-4 text-sm text-red-600">{fetchError}</div>
          )}

          {/* Floating Filter Bar */}
          <div className="sticky top-6 z-40 mb-12">
            <div className="mx-auto max-w-fit rounded-full bg-white/70 p-2 shadow-xl backdrop-blur-xl ring-1 ring-charcoal/5">
              <div className="flex items-center gap-2">
                {/* Date Picker Pill */}
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className={`
                        flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all
                        ${selectedDate
                          ? 'bg-charcoal text-white shadow-md'
                          : 'bg-white text-charcoal/70 hover:bg-light-grey border border-charcoal/10'
                        }
                      `}
                    >
                      <CalendarIcon className="h-4 w-4" />
                      {selectedDate
                        ? selectedDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
                        : 'Pick a Date'}
                      {selectedDate && (
                        <X
                          className="ml-1 h-3.5 w-3.5 hover:text-red-300"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDate(null);
                          }}
                        />
                      )}
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto border-none bg-transparent p-0 shadow-none" align="start">
                    <div className="rounded-3xl shadow-2xl overflow-hidden ring-1 ring-black/5">
                      <EventCalendar
                        selectedDate={selectedDate}
                        onSelectDate={handleSelectDate}
                        onMonthChange={(month) => setCalendarMonth(month)}
                        eventsByDate={eventsByDate}
                        loading={loading}
                      />
                      {selectedDate && (
                        <button
                          onClick={() => setSelectedDate(null)}
                          className="w-full bg-white border-t border-charcoal/5 py-3 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                        >
                          Clear Date
                        </button>
                      )}
                    </div>
                  </PopoverContent>
                </Popover>

                <div className="h-8 w-px bg-charcoal/10" />

                <EventFilters filters={filters} onChange={setFilters} cities={cities} />
              </div>
            </div>
          </div>

          {/* Event Grid */}
          <section>
            <div className="mb-8 text-center">
              <p className="font-handwriting text-2xl text-charcoal/40">Your Next Challenge Awaits</p>
            </div>
            <EventsGrid events={cardEvents} loading={loading} />
          </section>

          {/* CTA Section — only show when not logged in */}
          {!isLoggedIn && (
            <section className="mt-32 px-6">
              <div className="mx-auto max-w-5xl rounded-[3rem] bg-charcoal p-12 text-center shadow-2xl md:p-24">
                <div className="flex justify-center mb-8">
                  <div className="flex h-20 w-20 items-center justify-center rounded-[2rem] bg-white shadow-2xl">
                    <CalendarIcon className="h-10 w-10 text-primary" />
                  </div>
                </div>
                <h2 className="text-3xl font-bold tracking-tight text-white md:text-5xl">
                  Organizing an Event?
                </h2>
                <p className="mx-auto mt-6 max-w-xl text-lg text-white/60">
                  Put your race on the map. Reach India&apos;s most active community of runners, cyclists, and
                  fitness enthusiasts.
                </p>
                <Link
                  href="/signin?callbackUrl=/events"
                  className="mt-12 inline-flex items-center gap-3 rounded-full bg-white px-10 py-5 font-bold text-charcoal transition-all hover:bg-warm-beige active:scale-95"
                >
                  Sign in to Create Events
                </Link>
              </div>
            </section>
          )}
        </>
      )}

      {activeTab === 'my-events' && isLoggedIn && <MyEventsTab />}
      {activeTab === 'admin' && isAdmin && <AdminEventsTab />}
    </div>
  );
}
