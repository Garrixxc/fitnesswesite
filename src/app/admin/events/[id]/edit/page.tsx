'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { FormSection } from '@/components/admin/FormSection';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { Loader2, Save } from 'lucide-react';

const SPORTS = ['Running', 'Cycling', 'Swimming', 'Triathlon', 'Marathon', 'Other'];

export default function EditEventPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        sport: 'Running',
        startDate: '',
        endDate: '',
        registrationDeadline: '',
        location: '',
        city: '',
        state: '',
        venue: '',
        mapUrl: '',
        coverImage: '',
        currency: 'INR',
        capacity: '',
        featured: false,
        published: true,
        organizerName: '',
        organizerEmail: '',
        organizerPhone: '',
    });

    // Fetch event data
    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const response = await fetch(`/api/admin/events/${params.id}`);
                if (!response.ok) throw new Error('Failed to fetch event');

                const event = await response.json();

                // Format dates for datetime-local input
                const formatDate = (date: string | null | undefined) => {
                    if (!date) return '';
                    const d = new Date(date);
                    return d.toISOString().slice(0, 16);
                };

                setFormData({
                    title: event.title || '',
                    description: event.description || '',
                    sport: event.sport || 'Running',
                    startDate: formatDate(event.startDate),
                    endDate: formatDate(event.endDate),
                    registrationDeadline: formatDate(event.registrationDeadline),
                    location: event.location || '',
                    city: event.city || '',
                    state: event.state || '',
                    venue: event.venue || '',
                    mapUrl: event.mapUrl || '',
                    coverImage: event.coverImage || '',
                    currency: event.currency || 'INR',
                    capacity: event.capacity?.toString() || '',
                    featured: !!event.featured,
                    published: !!event.published,
                    organizerName: event.organizerName || '',
                    organizerEmail: event.organizerEmail || '',
                    organizerPhone: event.organizerPhone || '',
                });
            } catch (err: any) {
                setError(err.message);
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
            const response = await fetch(`/api/admin/events/${params.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    capacity: formData.capacity ? parseInt(formData.capacity) : null,
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to update event');
            }

            router.push('/admin/events');
            router.refresh();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <>
                <AdminHeader title="Edit Event" description="Update event information" />
                <div className="flex min-h-[400px] items-center justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </>
        );
    }

    return (
        <>
            <AdminHeader title="Edit Event" description="Update event information" />

            <div className="p-8">
                <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6">
                    {error && (
                        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
                            {error}
                        </div>
                    )}

                    {/* Basic Information */}
                    <FormSection title="Basic Information" description="Event details and description">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Event Title <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                placeholder="e.g., Mumbai Marathon 2024"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Description <span className="text-red-400">*</span>
                            </label>
                            <textarea
                                required
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={4}
                                className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                placeholder="Describe the event..."
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Sport <span className="text-red-400">*</span>
                                </label>
                                <select
                                    required
                                    value={formData.sport}
                                    onChange={(e) => setFormData({ ...formData, sport: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                >
                                    {SPORTS.map((sport) => (
                                        <option key={sport} value={sport}>
                                            {sport}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Currency</label>
                                <select
                                    value={formData.currency}
                                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                >
                                    <option value="INR">INR (₹)</option>
                                    <option value="USD">USD ($)</option>
                                </select>
                            </div>
                        </div>
                    </FormSection>

                    {/* Dates */}
                    <FormSection title="Event Dates" description="When is the event happening?">
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Start Date <span className="text-red-400">*</span>
                                </label>
                                <input
                                    type="datetime-local"
                                    required
                                    value={formData.startDate}
                                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">End Date</label>
                                <input
                                    type="datetime-local"
                                    value={formData.endDate}
                                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Registration Deadline
                                </label>
                                <input
                                    type="datetime-local"
                                    value={formData.registrationDeadline}
                                    onChange={(e) =>
                                        setFormData({ ...formData, registrationDeadline: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                        </div>
                    </FormSection>

                    {/* Location */}
                    <FormSection title="Location" description="Where is the event taking place?">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Location <span className="text-red-400">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    placeholder="e.g., Mumbai, India"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">City</label>
                                <input
                                    type="text"
                                    value={formData.city}
                                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    placeholder="Mumbai"
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">State</label>
                                <input
                                    type="text"
                                    value={formData.state}
                                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    placeholder="Maharashtra"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Venue</label>
                                <input
                                    type="text"
                                    value={formData.venue}
                                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    placeholder="Starting point"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">Google Maps URL</label>
                            <input
                                type="url"
                                value={formData.mapUrl}
                                onChange={(e) => setFormData({ ...formData, mapUrl: e.target.value })}
                                className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                placeholder="https://maps.google.com/..."
                            />
                        </div>
                    </FormSection>

                    {/* Images */}
                    <FormSection title="Event Images" description="Upload cover image for the event">
                        <ImageUpload
                            value={formData.coverImage}
                            onChange={(url) => setFormData({ ...formData, coverImage: url })}
                            folder="events"
                            label="Cover Image"
                            required
                        />
                    </FormSection>

                    {/* Settings */}
                    <FormSection title="Event Settings" description="Additional configuration">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Capacity (optional)
                            </label>
                            <input
                                type="number"
                                value={formData.capacity}
                                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                                className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                placeholder="Maximum participants"
                            />
                        </div>

                        <div className="flex gap-6">
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={formData.featured}
                                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                                    className="h-4 w-4 rounded border-card-border bg-card-bg text-primary focus:ring-2 focus:ring-primary/20"
                                />
                                <span className="text-sm font-medium text-white">Featured Event</span>
                            </label>

                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={formData.published}
                                    onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                                    className="h-4 w-4 rounded border-card-border bg-card-bg text-primary focus:ring-2 focus:ring-primary/20"
                                />
                                <span className="text-sm font-medium text-white">Publish Event</span>
                            </label>
                        </div>
                    </FormSection>

                    {/* Organizer Info */}
                    <FormSection title="Organizer Information" description="Contact details">
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Name</label>
                                <input
                                    type="text"
                                    value={formData.organizerName}
                                    onChange={(e) => setFormData({ ...formData, organizerName: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Email</label>
                                <input
                                    type="email"
                                    value={formData.organizerEmail}
                                    onChange={(e) => setFormData({ ...formData, organizerEmail: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Phone</label>
                                <input
                                    type="tel"
                                    value={formData.organizerPhone}
                                    onChange={(e) => setFormData({ ...formData, organizerPhone: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                        </div>
                    </FormSection>

                    {/* Actions */}
                    <div className="flex gap-4">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="rounded-xl border border-card-border bg-card-bg px-6 py-3 font-semibold text-white transition-all hover:bg-card-border"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/80 px-6 py-3 font-semibold text-white transition-all hover:shadow-lg hover:shadow-primary/20 disabled:opacity-50"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="h-5 w-5" />
                                    Save Changes
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}
