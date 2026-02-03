'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { FormSection } from '@/components/admin/FormSection';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { Loader2, Save } from 'lucide-react';

export default function EditClubPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        logo: '',
        location: '',
        website: '',
        instagram: '',
        facebook: '',
        twitter: '',
        email: '',
        phone: '',
    });

    // Fetch club data
    useEffect(() => {
        const fetchClub = async () => {
            try {
                const response = await fetch(`/api/admin/clubs/${params.id}`);
                if (!response.ok) throw new Error('Failed to fetch club');

                const club = await response.json();
                setFormData({
                    name: club.name || '',
                    description: club.description || '',
                    logo: club.logo || '',
                    location: club.location || '',
                    website: club.website || '',
                    instagram: club.instagram || '',
                    facebook: club.facebook || '',
                    twitter: club.twitter || '',
                    email: club.email || '',
                    phone: club.phone || '',
                });
            } catch (err: any) {
                setError(err.message);
            } finally {
                setFetching(false);
            }
        };

        fetchClub();
    }, [params.id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/admin/clubs/${params.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to update club');
            }

            router.push('/admin/clubs');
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
                <AdminHeader title="Edit Club" description="Update club information" />
                <div className="flex min-h-[400px] items-center justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
            </>
        );
    }

    return (
        <>
            <AdminHeader title="Edit Club" description="Update club information" />

            <div className="p-8">
                <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6">
                    {error && (
                        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
                            {error}
                        </div>
                    )}

                    {/* Basic Information */}
                    <FormSection title="Basic Information" description="Club details">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Club Name <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                placeholder="e.g., Mumbai Runners Club"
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
                                className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                placeholder="Tell us about this club..."
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">Location</label>
                            <input
                                type="text"
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                placeholder="e.g., Mumbai, India"
                            />
                        </div>
                    </FormSection>

                    {/* Logo */}
                    <FormSection title="Club Logo" description="Upload club logo or image">
                        <ImageUpload
                            value={formData.logo}
                            onChange={(url) => setFormData({ ...formData, logo: url })}
                            folder="clubs"
                            label="Club Logo"
                        />
                    </FormSection>

                    {/* Contact Information */}
                    <FormSection title="Contact Information" description="How to reach this club">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    placeholder="club@example.com"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Phone</label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    placeholder="+91 98765 43210"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">Website</label>
                            <input
                                type="url"
                                value={formData.website}
                                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                                className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                placeholder="https://example.com"
                            />
                        </div>
                    </FormSection>

                    {/* Social Media */}
                    <FormSection title="Social Media" description="Social media profiles">
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Instagram</label>
                                <input
                                    type="url"
                                    value={formData.instagram}
                                    onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    placeholder="https://instagram.com/..."
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Facebook</label>
                                <input
                                    type="url"
                                    value={formData.facebook}
                                    onChange={(e) => setFormData({ ...formData, facebook: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    placeholder="https://facebook.com/..."
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Twitter</label>
                                <input
                                    type="url"
                                    value={formData.twitter}
                                    onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    placeholder="https://twitter.com/..."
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
                            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-3 font-semibold text-white transition-all hover:shadow-lg hover:shadow-blue-500/20 disabled:opacity-50"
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
