'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { FormSection } from '@/components/admin/FormSection';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { Loader2, Save } from 'lucide-react';
import { SPORT_OPTIONS, getEventTypesForSport, DIFFICULTY_OPTIONS, RACE_MOOD_OPTIONS } from '@/lib/events-constants';
import type { Sport } from '@prisma/client';

const CURRENCY_OPTIONS = [
  { value: 'INR', label: 'INR (₹)', symbol: '₹' },
  { value: 'USD', label: 'USD ($)', symbol: '$' },
  { value: 'EUR', label: 'EUR (€)', symbol: '€' },
  { value: 'GBP', label: 'GBP (£)', symbol: '£' },
];

const getCurrencySymbol = (currency: string) => {
  const symbols: Record<string, string> = {
    INR: '₹',
    USD: '$',
    EUR: '€',
    GBP: '£',
  };
  return symbols[currency] || currency;
};

export default function EditEventPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [slug, setSlug] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    sport: 'RUN' as Sport,
    eventTypeNames: [] as string[],
    defaultPrice: '0',
    startDate: '',
    endDate: '',
    registrationDeadline: '',
    location: '',
    city: '',
    state: '',
    venue: '',
    mapUrl: '',
    coverImage: '',
    image2: '',
    currency: 'INR',
    capacity: '',
    featured: false,
    published: true,
    organizerName: '',
    organizerEmail: '',
    organizerPhone: '',
    organizerWebsiteUrl: '',
    difficulty: '',
    raceMood: '',
  });

  const eventTypeOptions = getEventTypesForSport(formData.sport);

  const toggleEventType = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      eventTypeNames: prev.eventTypeNames.includes(value)
        ? prev.eventTypeNames.filter((x) => x !== value)
        : [...prev.eventTypeNames, value],
    }));
  };

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await fetch(`/api/admin/events/${params.id}`);
        if (!res.ok) throw new Error('Failed to fetch event');
        const event = await res.json();
        const formatDate = (date: string | null | undefined) => {
          if (!date) return '';
          return new Date(date).toISOString().slice(0, 16);
        };
        const names = (event.registrationTypes ?? []).map((rt: { name: string }) => rt.name);
        const defaultPrice = event.registrationTypes?.[0]?.price ?? 0;
        setSlug(event.slug || '');
        setFormData({
          title: event.title || '',
          description: event.description || '',
          sport: (event.sport || 'RUN') as Sport,
          eventTypeNames: names,
          defaultPrice: String(defaultPrice),
          startDate: formatDate(event.startDate),
          endDate: formatDate(event.endDate),
          registrationDeadline: formatDate(event.registrationDeadline),
          location: event.location || '',
          city: event.city || '',
          state: event.state || '',
          venue: event.venue || '',
          mapUrl: event.mapUrl || '',
          coverImage: event.coverImage || '',
          image2: event.images?.[0] || '',
          currency: event.currency || 'INR',
          capacity: event.capacity?.toString() || '',
          featured: !!event.featured,
          published: !!event.published,
          organizerName: event.organizerName || '',
          organizerEmail: event.organizerEmail || '',
          organizerPhone: event.organizerPhone || '',
          organizerWebsiteUrl: event.organizerWebsiteUrl || '',
          difficulty: (event.tags ?? []).find((t: string) => DIFFICULTY_OPTIONS.some((d) => d.value === t)) ?? '',
          raceMood: (event.tags ?? []).find((t: string) => RACE_MOOD_OPTIONS.some((r) => r.value === t)) ?? '',
        });
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load');
      } finally {
        setFetching(false);
      }
    };
    fetchEvent();
  }, [params.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const price = Math.max(0, parseInt(formData.defaultPrice, 10) || 0);
      const registrationTypes =
        formData.eventTypeNames.length > 0
          ? formData.eventTypeNames.map((name) => ({
            name,
            price,
            distanceKm: null,
            capacity: null,
          }))
          : [{ name: 'General', price, distanceKm: null, capacity: null }];
      const images = formData.image2 ? [formData.image2] : [];
      const tags = [formData.difficulty, formData.raceMood].filter(Boolean);

      const res = await fetch(`/api/admin/events/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          sport: formData.sport,
          startDate: formData.startDate,
          endDate: formData.endDate || null,
          registrationDeadline: formData.registrationDeadline || null,
          location: formData.location,
          city: formData.city || null,
          state: formData.state || null,
          venue: formData.venue || null,
          mapUrl: formData.mapUrl || null,
          coverImage: formData.coverImage || null,
          images,
          currency: formData.currency,
          capacity: formData.capacity ? parseInt(formData.capacity, 10) : null,
          featured: formData.featured,
          published: formData.published,
          organizerName: formData.organizerName || null,
          organizerEmail: formData.organizerEmail || null,
          organizerPhone: formData.organizerPhone || null,
          organizerWebsiteUrl: formData.organizerWebsiteUrl?.trim() || null,
          tags,
          registrationTypes,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update');
      }
      router.push('/admin/events');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <>
        <AdminHeader title="Edit Event" description="Update event" />
        <div className="flex min-h-[400px] items-center justify-center bg-light-grey-alt p-8">
          <Loader2 className="h-8 w-8 animate-spin text-charcoal" />
        </div>
      </>
    );
  }

  return (
    <>
      <AdminHeader title="Edit Event" description="Update event details" />

      <div className="min-h-screen bg-light-grey-alt p-6 md:p-8">
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50/80 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <FormSection title="Basic information" description="Title, sport, and event types">
            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">Event title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="admin-input w-full rounded-xl px-4 py-2.5"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">Sport type</label>
              <select
                value={formData.sport}
                onChange={(e) => {
                  const sport = e.target.value as Sport;
                  setFormData({ ...formData, sport, eventTypeNames: [] });
                }}
                className="admin-input w-full rounded-xl px-4 py-2.5"
              >
                {SPORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">Event types (multi-select)</label>
              <div className="flex flex-wrap gap-2">
                {eventTypeOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleEventType(opt.label)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${formData.eventTypeNames.includes(opt.label)
                      ? 'bg-charcoal text-white'
                      : 'border border-charcoal/20 bg-white text-charcoal hover:bg-light-grey'
                      }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-charcoal">Default price ({getCurrencySymbol(formData.currency)})</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={formData.defaultPrice}
                  onChange={(e) => setFormData({ ...formData, defaultPrice: e.target.value })}
                  className="admin-input w-full max-w-[140px] rounded-xl px-4 py-2.5"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-charcoal">Currency</label>
                <select
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                  className="admin-input w-full rounded-xl px-4 py-2.5"
                >
                  {CURRENCY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-charcoal">Difficulty (for filters)</label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                  className="admin-input w-full rounded-xl px-4 py-2.5"
                >
                  <option value="">None</option>
                  {DIFFICULTY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-charcoal">Race mood (for filters)</label>
                <select
                  value={formData.raceMood}
                  onChange={(e) => setFormData({ ...formData, raceMood: e.target.value })}
                  className="admin-input w-full rounded-xl px-4 py-2.5"
                >
                  <option value="">None</option>
                  {RACE_MOOD_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">Description</label>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="admin-input w-full rounded-xl px-4 py-2.5"
              />
            </div>
          </FormSection>

          <FormSection title="Date & time" description="When the event takes place">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-charcoal">Start date & time *</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="admin-input w-full rounded-xl px-4 py-2.5"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-charcoal">End date & time</label>
                <input
                  type="datetime-local"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="admin-input w-full rounded-xl px-4 py-2.5"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-charcoal">Registration deadline</label>
                <input
                  type="datetime-local"
                  value={formData.registrationDeadline}
                  onChange={(e) => setFormData({ ...formData, registrationDeadline: e.target.value })}
                  className="admin-input w-full rounded-xl px-4 py-2.5"
                />
              </div>
            </div>
          </FormSection>

          <FormSection title="Location" description="Where the event is held">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-charcoal">Location / address *</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="admin-input w-full rounded-xl px-4 py-2.5"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-charcoal">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="admin-input w-full rounded-xl px-4 py-2.5"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-charcoal">State</label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="admin-input w-full rounded-xl px-4 py-2.5"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-charcoal">Venue name</label>
                <input
                  type="text"
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  className="admin-input w-full rounded-xl px-4 py-2.5"
                />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">Google Maps URL</label>
              <input
                type="url"
                value={formData.mapUrl}
                onChange={(e) => setFormData({ ...formData, mapUrl: e.target.value })}
                className="admin-input w-full rounded-xl px-4 py-2.5"
              />
            </div>
          </FormSection>

          <FormSection title="Images" description="Cover and second image">
            <ImageUpload
              value={formData.coverImage}
              onChange={(url) => setFormData({ ...formData, coverImage: url })}
              folder="events"
              label="Cover image"
              required
            />
            <ImageUpload
              value={formData.image2}
              onChange={(url) => setFormData({ ...formData, image2: url })}
              folder="events"
              label="Second image (optional)"
            />
          </FormSection>

          <FormSection title="Organizer" description="Contact and registration link">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-charcoal">Organizer name</label>
                <input
                  type="text"
                  value={formData.organizerName}
                  onChange={(e) => setFormData({ ...formData, organizerName: e.target.value })}
                  className="admin-input w-full rounded-xl px-4 py-2.5"
                />
              </div>
              <div className="rounded-xl border-2 border-charcoal/10 bg-amber-50/50 p-4">
                <label className="mb-2 block text-sm font-semibold text-charcoal">
                  Registration URL <span className="font-normal text-charcoal/60">(where users go when they click &quot;Register&quot;)</span>
                </label>
                <input
                  type="url"
                  value={formData.organizerWebsiteUrl}
                  onChange={(e) => setFormData({ ...formData, organizerWebsiteUrl: e.target.value })}
                  className="admin-input w-full rounded-xl px-4 py-2.5"
                  placeholder="https://your-registration-page.com or https://forms.google.com/..."
                />
                <p className="mt-1.5 text-xs text-charcoal/60">Leave empty to hide the Register button on the event page.</p>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-charcoal">Email</label>
                <input
                  type="email"
                  value={formData.organizerEmail}
                  onChange={(e) => setFormData({ ...formData, organizerEmail: e.target.value })}
                  className="admin-input w-full rounded-xl px-4 py-2.5"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-charcoal">Phone</label>
                <input
                  type="tel"
                  value={formData.organizerPhone}
                  onChange={(e) => setFormData({ ...formData, organizerPhone: e.target.value })}
                  className="admin-input w-full rounded-xl px-4 py-2.5"
                />
              </div>
            </div>
          </FormSection>

          <FormSection title="Settings" description="Capacity and visibility">
            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">Capacity (optional)</label>
              <input
                type="number"
                min={0}
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                className="admin-input w-full max-w-[160px] rounded-xl px-4 py-2.5"
              />
            </div>
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="h-4 w-4 rounded border-charcoal/20 text-charcoal focus:ring-2 focus:ring-charcoal/10"
                />
                <span className="text-sm font-medium text-charcoal">Featured</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.published}
                  onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                  className="h-4 w-4 rounded border-charcoal/20 text-charcoal focus:ring-2 focus:ring-charcoal/10"
                />
                <span className="text-sm font-medium text-charcoal">Publish</span>
              </label>
            </div>
          </FormSection>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-xl border border-charcoal/20 bg-white px-6 py-3 font-semibold text-charcoal hover:bg-light-grey"
            >
              Cancel
            </button>
            {slug && (
              <a
                href={`/events/${slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-charcoal/20 bg-white px-6 py-3 font-semibold text-charcoal hover:bg-light-grey"
              >
                Preview
              </a>
            )}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary-ac flex items-center gap-2 rounded-xl px-6 py-3 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  Save changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
