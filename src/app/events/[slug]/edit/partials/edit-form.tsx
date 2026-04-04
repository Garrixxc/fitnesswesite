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
    Save,
} from 'lucide-react';
import { SPORT_OPTIONS, EVENT_TYPES_BY_SPORT } from '@/lib/events-constants';
import type { Sport } from '@/generated/client';
import { ImageUpload } from '@/components/admin/ImageUpload';

interface EditEventFormProps {
    event: any; // Using any for brevity, though ideally typed
}

export default function EditEventForm({ event }: EditEventFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

    // Helper to format date for datetime-local input
    const formatDate = (date: string | Date | null) => {
        if (!date) return '';
        const d = new Date(date);
        return d.toISOString().slice(0, 16);
    };

    // Form state pre-populated with event data
    const [formData, setFormData] = useState({
        title: event.title || '',
        sport: (event.sport as Sport) || 'RUN',
        description: event.description || '',
        location: event.location || '',
        city: event.city || '',
        state: event.state || '',
        venue: event.venue || '',
        mapUrl: event.mapUrl || '',
        startDate: formatDate(event.startDate),
        endDate: formatDate(event.endDate),
        registrationDeadline: formatDate(event.registrationDeadline),
        externalRegistrationUrl: event.externalRegistrationUrl || '',
        coverImage: event.coverImage || '',
        images: event.images || [],
        tags: event.tags || [],
        featured: !!event.featured,
    });

    // Inline registration types
    const [regTypes, setRegTypes] = useState(
        event.registrationTypes?.length > 0
            ? event.registrationTypes.map((rt: any) => ({
                id: rt.id,
                name: rt.name,
                distanceKm: rt.distanceKm || 0,
            }))
            : [{ name: 'General Registration', distanceKm: 0 }]
    );

    function addRegType() {
        setRegTypes([...regTypes, { name: '', distanceKm: 0 }]);
    }

    function removeRegType(idx: number) {
        if (regTypes.length <= 1) return;
        setRegTypes(regTypes.filter((_: any, i: number) => i !== idx));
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
            const res = await fetch(`/api/events/${event.slug}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    registrationTypes: regTypes.map((rt: any) => ({
                        ...rt,
                        price: 0, // All events are free now
                    })),
                }),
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

            router.push(`/events/${event.slug}`);
            router.refresh();
        } catch (err: any) {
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

            {/* Basic Info */}
            <section>
                <div className="mb-6 flex items-center gap-2 border-b border-charcoal/5 pb-2">
                    <Type className="h-5 w-5 text-charcoal/40" />
                    <h2 className="text-xl font-bold text-charcoal">Event Details</h2>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                    <div className="col-span-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
                            Event Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            value={formData.title}
                            onChange={(e) => {
                                setFormData({ ...formData, title: e.target.value });
                                if (fieldErrors.title) setFieldErrors({ ...fieldErrors, title: [] });
                            }}
                            className={`mt-1.5 w-full rounded-2xl border bg-white px-4 py-3 text-charcoal outline-none transition-all ${fieldErrors.title ? 'border-red-500' : 'border-charcoal/10 focus:border-charcoal/30'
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
                            className={`mt-1.5 w-full rounded-2xl border bg-white px-4 py-3 text-charcoal outline-none transition-all appearance-none ${fieldErrors.sport ? 'border-red-500' : 'border-charcoal/10 focus:border-charcoal/30'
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

                    <div>
                        <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
                            Registration URL
                        </label>
                        <input
                            type="url"
                            value={formData.externalRegistrationUrl}
                            onChange={(e) => setFormData({ ...formData, externalRegistrationUrl: e.target.value })}
                            className="mt-1.5 w-full rounded-2xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal outline-none transition-all focus:border-charcoal/30"
                        />
                    </div>

                    <div className="col-span-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
                            Description <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            required
                            rows={6}
                            value={formData.description}
                            onChange={(e) => {
                                setFormData({ ...formData, description: e.target.value });
                                if (fieldErrors.description) setFieldErrors({ ...fieldErrors, description: [] });
                            }}
                            className={`mt-1.5 w-full rounded-2xl border bg-white px-4 py-3 text-charcoal outline-none transition-all ${fieldErrors.description ? 'border-red-500' : 'border-charcoal/10 focus:border-charcoal/30'
                                }`}
                        />
                        {fieldErrors.description?.map((err, i) => (
                            <p key={i} className="mt-1 text-xs font-medium text-red-500">{err}</p>
                        ))}
                    </div>
                </div>
            </section>

            {/* Date & Time */}
            <section>
                <div className="mb-6 flex items-center gap-2 border-b border-charcoal/5 pb-2">
                    <Calendar className="h-5 w-5 text-charcoal/40" />
                    <h2 className="text-xl font-bold text-charcoal">Schedule & Location</h2>
                </div>
                <div className="grid gap-6 md:grid-cols-3">
                    <div>
                        <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
                            Start <span className="text-red-500">*</span>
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
                            End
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
                            Deadline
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
                            Address <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            required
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
                            value={formData.state}
                            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                            className="mt-1.5 w-full rounded-2xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal outline-none transition-all focus:border-charcoal/30"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
                            Featured?
                        </label>
                        <div className="mt-4 flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={formData.featured}
                                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                                className="h-5 w-5 rounded border-charcoal/10 text-primary focus:ring-primary"
                            />
                            <span className="text-sm text-charcoal/60">Yes, highlight this event</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Registration Types */}
            <section>
                <div className="mb-6 flex items-center justify-between border-b border-charcoal/5 pb-2">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-charcoal/40" />
                        <h2 className="text-xl font-bold text-charcoal">Registrations</h2>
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
                    {regTypes.map((rt: any, idx: number) => (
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

            {/* Media */}
            <section>
                <div className="mb-6 flex items-center gap-2 border-b border-charcoal/5 pb-2">
                    <ImageIcon className="h-5 w-5 text-charcoal/40" />
                    <h2 className="text-xl font-bold text-charcoal">Media</h2>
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
                    <p className="text-sm font-medium text-charcoal">Save Changes</p>
                    <p className="text-xs text-charcoal/60">
                        Status: <span className="font-bold">{event.status}</span>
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
                                <Save className="h-4 w-4" />
                                Update Event
                            </>
                        )}
                    </button>
                </div>
            </div>
        </form>
    );
}
