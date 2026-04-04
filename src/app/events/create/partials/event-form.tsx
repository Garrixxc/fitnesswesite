'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  MapPin,
  Type,
  FileText,
  Link as LinkIcon,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronRight,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import { SPORT_OPTIONS, DIFFICULTY_OPTIONS, RACE_MOOD_OPTIONS, EVENT_TYPES_BY_SPORT } from '@/lib/events-constants';
import type { Sport } from '@/generated/client';
import { ImageUpload } from '@/components/admin/ImageUpload';

interface EventCreateFormProps {
  userRole?: 'USER' | 'ORGANIZER' | 'ADMIN';
}

export default function EventCreateForm({ userRole }: EventCreateFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    sport: 'RUN' as Sport,
    description: '',
    location: '',
    city: '',
    state: '',
    venue: '',
    mapUrl: '',
    startDate: '',
    endDate: '',
    registrationDeadline: '',
    externalRegistrationUrl: '',
    organizerName: '',
    organizerUrl: '',
    registrationMode: 'INTERNAL' as 'INTERNAL' | 'EXTERNAL',
    coverImage: '',
    images: [] as string[],
    tags: [] as string[],
    capacity: '',
  });

  // Inline registration types
  const [regTypes, setRegTypes] = useState([
    { name: 'General Registration', distanceKm: 0 },
  ]);

  function addRegType() {
    setRegTypes([...regTypes, { name: '', distanceKm: 0 }]);
  }

  function removeRegType(idx: number) {
    if (regTypes.length <= 1) return;
    setRegTypes(regTypes.filter((_, i) => i !== idx));
  }

  function updateRegType(idx: number, field: string, value: any) {
    const next = [...regTypes];
    // Fix: distance cannot be negative
    if (field === 'distanceKm') {
      value = Math.max(0, parseFloat(value) || 0);
    }
    next[idx] = { ...next[idx], [field]: value };
    setRegTypes(next);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        capacity: formData.capacity ? parseInt(formData.capacity, 10) : null,
        registrationTypes: formData.registrationMode === 'INTERNAL' ? regTypes.map(rt => ({
          name: rt.name,
          price: 0, // All events are free
          distanceKm: rt.distanceKm ? Number(rt.distanceKm) : null,
          capacity: null,
        })) : [],
      };

      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      let data: any = {};
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await res.json();
      }

      if (!res.ok) {
        if (data.error?.details?.fieldErrors) {
          setFieldErrors(data.error.details.fieldErrors);
          throw new Error('Please fix the errors below');
        }
        throw new Error(data.error?.message ?? `Server Error (${res.status})`);
      }

      router.push(`/events/${data.event.slug}`);
      router.refresh();
    } catch (err: any) {
      console.error('Event creation error:', err);
      setError(err.message);
      setFieldErrors(prev => ({ ...prev }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-10">
      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Section: Basic Info */}
      <section>
        <div className="mb-6 flex items-center gap-2 border-b border-charcoal/5 pb-2">
          <Type className="h-5 w-5 text-charcoal/40" />
          <h2 className="text-xl font-bold text-charcoal">Basic Information</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="col-span-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
              Event Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Mumbai Midnight Half Marathon"
              value={formData.title}
              onChange={(e) => {
                setFormData({ ...formData, title: e.target.value });
                if (fieldErrors.title) setFieldErrors({ ...fieldErrors, title: [] });
              }}
              className={`mt-1.5 w-full rounded-2xl border bg-white px-4 py-3 text-charcoal outline-none transition-all focus:ring-4 focus:ring-charcoal/5 ${fieldErrors.title ? 'border-red-500' : 'border-charcoal/10 focus:border-charcoal/30'
                }`}
            />
            {fieldErrors.title?.map((err, i) => (
              <p key={i} className="mt-1 text-xs font-medium text-red-500">{err}</p>
            ))}
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
              Sport <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.sport}
              onChange={(e) => {
                setFormData({ ...formData, sport: e.target.value as Sport });
                if (fieldErrors.sport) setFieldErrors({ ...fieldErrors, sport: [] });
              }}
              className={`mt-1.5 w-full rounded-2xl border bg-white px-4 py-3 text-charcoal outline-none transition-all focus:ring-4 focus:ring-charcoal/5 appearance-none ${fieldErrors.sport ? 'border-red-500' : 'border-charcoal/10 focus:border-charcoal/30'
                }`}
            >
              {SPORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            {fieldErrors.sport?.map((err, i) => (
              <p key={i} className="mt-1 text-xs font-medium text-red-500">{err}</p>
            ))}
          </div>

          <div className="col-span-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={6}
              placeholder="Tell people about the route, kit collection, prizes, and more..."
              value={formData.description}
              onChange={(e) => {
                setFormData({ ...formData, description: e.target.value });
                if (fieldErrors.description) setFieldErrors({ ...fieldErrors, description: [] });
              }}
              className={`mt-1.5 w-full rounded-2xl border bg-white px-4 py-3 text-charcoal outline-none transition-all focus:ring-4 focus:ring-charcoal/5 ${fieldErrors.description ? 'border-red-500' : 'border-charcoal/10 focus:border-charcoal/30'
                }`}
            />
            {fieldErrors.description?.map((err, i) => (
              <p key={i} className="mt-1 text-xs font-medium text-red-500">{err}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Registration Mode - Admin Only */}
      {userRole === 'ADMIN' && (
        <section className="rounded-3xl border border-primary/20 bg-primary/5 p-6 md:p-8">
          <div className="mb-6 flex items-center gap-2 border-b border-primary/10 pb-2">
            <LinkIcon className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold text-charcoal">Registration Mode</h2>
          </div>
          <div className="grid gap-6">
            <div className="flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, registrationMode: 'INTERNAL' })}
                className={`flex-1 rounded-2xl border-2 px-6 py-4 text-sm font-bold transition-all ${formData.registrationMode === 'INTERNAL'
                  ? 'border-primary bg-primary text-white'
                  : 'border-charcoal/10 bg-white text-charcoal hover:border-charcoal/30'
                  }`}
              >
                Internal Registration
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, registrationMode: 'EXTERNAL' })}
                className={`flex-1 rounded-2xl border-2 px-6 py-4 text-sm font-bold transition-all ${formData.registrationMode === 'EXTERNAL'
                  ? 'border-primary bg-primary text-white'
                  : 'border-charcoal/10 bg-white text-charcoal hover:border-charcoal/30'
                  }`}
              >
                External Redirect
              </button>
            </div>

            {formData.registrationMode === 'EXTERNAL' && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
                  External Registration URL <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-1.5">
                  <LinkIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-charcoal/30" />
                  <input
                    type="url"
                    required={formData.registrationMode === 'EXTERNAL'}
                    placeholder="https://example.com/register"
                    value={formData.externalRegistrationUrl}
                    onChange={(e) => {
                      setFormData({ ...formData, externalRegistrationUrl: e.target.value });
                      if (fieldErrors.externalRegistrationUrl) setFieldErrors({ ...fieldErrors, externalRegistrationUrl: [] });
                    }}
                    className={`block w-full rounded-2xl border bg-white py-3 pl-12 pr-4 text-charcoal outline-none transition-all focus:ring-4 focus:ring-primary/5 ${fieldErrors.externalRegistrationUrl ? 'border-red-500' : 'border-charcoal/10 focus:border-primary/30'
                      }`}
                  />
                </div>
                {fieldErrors.externalRegistrationUrl?.map((err, i) => (
                  <p key={i} className="mt-1 text-xs font-medium text-red-500">{err}</p>
                ))}
                <p className="mt-2 text-xs text-charcoal/50 italic">
                  Note: For external events, AthleteCult will simply redirect users to this URL when they click "Register".
                </p>
              </div>
            )}

            {/* Section: Organizer Details */}
            <section>
              <div className="mb-6 flex items-center gap-2 border-b border-charcoal/5 pb-2">
                <User className="h-5 w-5 text-charcoal/40" />
                <h2 className="text-xl font-bold text-charcoal">Organizer Details</h2>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
                    Organizer Name (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mumbai Road Runners"
                    value={formData.organizerName}
                    onChange={(e) => {
                      setFormData({ ...formData, organizerName: e.target.value });
                      if (fieldErrors.organizerName) setFieldErrors({ ...fieldErrors, organizerName: [] });
                    }}
                    className={`mt-1.5 w-full rounded-2xl border bg-white px-4 py-3 text-charcoal outline-none transition-all ${fieldErrors.organizerName ? 'border-red-500' : 'border-charcoal/10 focus:border-charcoal/30'
                      }`}
                  />
                  <p className="mt-1 text-xs text-charcoal/50">Leave blank to use your profile name</p>
                  {fieldErrors.organizerName?.map((err, i) => (
                    <p key={i} className="mt-1 text-xs font-medium text-red-500">{err}</p>
                  ))}
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
                    Organizer Website / Social URL (Optional)
                  </label>
                  <div className="relative mt-1.5">
                    <LinkIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-charcoal/30" />
                    <input
                      type="url"
                      placeholder="https://instagram.com/mumbairoadrunners"
                      value={formData.organizerUrl}
                      onChange={(e) => {
                        setFormData({ ...formData, organizerUrl: e.target.value });
                        if (fieldErrors.organizerUrl) setFieldErrors({ ...fieldErrors, organizerUrl: [] });
                      }}
                      className={`block w-full rounded-2xl border bg-white py-3 pl-12 pr-4 text-charcoal outline-none transition-all focus:ring-4 focus:ring-charcoal/5 ${fieldErrors.organizerUrl ? 'border-red-500' : 'border-charcoal/10 focus:border-charcoal/30'
                        }`}
                    />
                  </div>
                  {fieldErrors.organizerUrl?.map((err, i) => (
                    <p key={i} className="mt-1 text-xs font-medium text-red-500">{err}</p>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </section>
      )}

      {/* Section: Date & Time */}
      <section>
        <div className="mb-6 flex items-center gap-2 border-b border-charcoal/5 pb-2">
          <Calendar className="h-5 w-5 text-charcoal/40" />
          <h2 className="text-xl font-bold text-charcoal">When & Where</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
              Start Date & Time <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              required
              value={formData.startDate}
              onChange={(e) => {
                setFormData({ ...formData, startDate: e.target.value });
                if (fieldErrors.startDate) setFieldErrors({ ...fieldErrors, startDate: [] });
              }}
              className={`mt-1.5 w-full rounded-2xl border bg-white px-4 py-3 text-charcoal outline-none transition-all ${fieldErrors.startDate ? 'border-red-500' : 'border-charcoal/10 focus:border-charcoal/30'
                }`}
            />
            {fieldErrors.startDate?.map((err, i) => (
              <p key={i} className="mt-1 text-xs font-medium text-red-500">{err}</p>
            ))}
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
              End Date (Optional)
            </label>
            <input
              type="datetime-local"
              value={formData.endDate}
              onChange={(e) => {
                setFormData({ ...formData, endDate: e.target.value });
                if (fieldErrors.endDate) setFieldErrors({ ...fieldErrors, endDate: [] });
              }}
              className={`mt-1.5 w-full rounded-2xl border bg-white px-4 py-3 text-charcoal outline-none transition-all ${fieldErrors.endDate ? 'border-red-500' : 'border-charcoal/10 focus:border-charcoal/30'
                }`}
            />
            {fieldErrors.endDate?.map((err, i) => (
              <p key={i} className="mt-1 text-xs font-medium text-red-500">{err}</p>
            ))}
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
              Reg. Deadline (Optional)
            </label>
            <input
              type="datetime-local"
              value={formData.registrationDeadline}
              onChange={(e) => setFormData({ ...formData, registrationDeadline: e.target.value })}
              className="mt-1.5 w-full rounded-2xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal outline-none transition-all focus:border-charcoal/30"
            />
          </div>

          <div className="col-span-full">
            <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
              Full Address / Location <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Gateway of India, Apollo Bandar, Colaba"
              value={formData.location}
              onChange={(e) => {
                setFormData({ ...formData, location: e.target.value });
                if (fieldErrors.location) setFieldErrors({ ...fieldErrors, location: [] });
              }}
              className={`mt-1.5 w-full rounded-2xl border bg-white px-4 py-3 text-charcoal outline-none transition-all ${fieldErrors.location ? 'border-red-500' : 'border-charcoal/10 focus:border-charcoal/30'
                }`}
            />
            {fieldErrors.location?.map((err, i) => (
              <p key={i} className="mt-1 text-xs font-medium text-red-500">{err}</p>
            ))}
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
              City
            </label>
            <input
              type="text"
              placeholder="e.g. Mumbai"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              className="mt-1.5 w-full rounded-2xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal outline-none transition-all focus:border-charcoal/30"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
              State
            </label>
            <input
              type="text"
              placeholder="e.g. Maharashtra"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              className="mt-1.5 w-full rounded-2xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal outline-none transition-all focus:border-charcoal/30"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
              Venue Name (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. MMRDA Grounds"
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
              className="mt-1.5 w-full rounded-2xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal outline-none transition-all focus:border-charcoal/30"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
              Capacity (Optional)
            </label>
            <input
              type="number"
              min="1"
              max="500"
              placeholder="e.g. 100"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
              className="mt-1.5 w-full rounded-2xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal outline-none transition-all focus:border-charcoal/30"
            />
            <p className="mt-1 text-xs text-charcoal/60">Maximum 500 participants</p>
          </div>
        </div>
      </section>

      {/* Section: Registration Types (Only for Internal) */}
      {formData.registrationMode === 'INTERNAL' && (
        <section>
          <div className="mb-6 flex items-center justify-between border-b border-charcoal/5 pb-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-charcoal/40" />
              <h2 className="text-xl font-bold text-charcoal">Registration Types</h2>
            </div>
            <button
              type="button"
              onClick={addRegType}
              className="text-sm font-semibold text-primary hover:underline"
            >
              + Add Type
            </button>
          </div>
          <div className="space-y-4">
            {regTypes.map((rt, idx) => (
              <div
                key={idx}
                className="group relative grid gap-4 rounded-2xl border border-charcoal/5 bg-light-grey/30 p-4 md:grid-cols-4"
              >
                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-charcoal/40">Name</label>
                  {formData.sport === 'TREK' ? (
                    <select
                      value={rt.name}
                      onChange={(e) => updateRegType(idx, 'name', e.target.value)}
                      className="mt-1 w-full bg-transparent text-sm font-medium outline-none appearance-none"
                    >
                      <option value="">Select Trek Type</option>
                      {EVENT_TYPES_BY_SPORT.TREK.map(t => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      required
                      placeholder="e.g. Early Bird 21K"
                      value={rt.name}
                      onChange={(e) => updateRegType(idx, 'name', e.target.value)}
                      className="mt-1 w-full bg-transparent text-sm font-medium outline-none"
                    />
                  )}
                </div>
                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-charcoal/40">Distance (km)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="0"
                    value={rt.distanceKm}
                    onChange={(e) => updateRegType(idx, 'distanceKm', e.target.value)}
                    className="mt-1 w-full bg-transparent text-sm font-medium outline-none"
                  />
                </div>
                {regTypes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRegType(idx)}
                    className="absolute -right-2 -top-2 hidden h-6 w-6 items-center justify-center rounded-full bg-red-100 text-red-600 shadow-sm group-hover:flex"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section: Media */}
      <section>
        <div className="mb-6 flex items-center gap-2 border-b border-charcoal/5 pb-2">
          <ImageIcon className="h-5 w-5 text-charcoal/40" />
          <h2 className="text-xl font-bold text-charcoal">Media & Links</h2>
        </div>
        <div>
          <ImageUpload
            value={formData.coverImage}
            onChange={(url) => setFormData({ ...formData, coverImage: url })}
            folder="events"
            label="Cover Image"
            required
          />
        </div>
      </section>

      {/* Footer / Submit */}
      <div className="flex flex-col items-center justify-between gap-4 border-t border-charcoal/10 pt-10 sm:flex-row">
        <div>
          <p className="text-sm font-medium text-charcoal">Ready to go?</p>
          <p className="text-xs text-charcoal/60">
            Your event will be <span className="font-bold text-emerald-600">published immediately</span> and participants can register for free!
          </p>
        </div>
        <div className="flex w-full items-center gap-3 sm:w-auto">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 rounded-2xl border border-charcoal/10 px-8 py-4 text-sm font-bold text-charcoal hover:bg-light-grey sm:flex-none"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-charcoal px-10 py-4 text-sm font-bold text-white shadow-xl transition-all hover:bg-charcoal/90 hover:-translate-y-1 active:scale-95 disabled:opacity-50 sm:flex-none"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Create Event
                <ChevronRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
