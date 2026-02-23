'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FormSection } from './FormSection';
import { ImageUpload } from './ImageUpload';
import { Loader2, Save, Globe, Instagram, Facebook, Twitter, MapPin, Mail, Phone, Link2, Youtube, ExternalLink } from 'lucide-react';
import { ClubInput } from '@/lib/validators/club';
import { Sport, ClubType, DataQualityStatus } from '@/generated/client';

interface ClubFormProps {
    initialData?: any;
    isEditing?: boolean;
}

export function ClubForm({ initialData, isEditing = false }: ClubFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        name: initialData?.name || '',
        tagline: initialData?.tagline || '',
        description: initialData?.description || '',
        logo: initialData?.logo || '',
        coverImage: initialData?.coverImage || '',
        location: initialData?.location || '',
        city: initialData?.city || '',
        state: initialData?.state || '',
        country: initialData?.country || 'India',
        primarySport: initialData?.primarySport || Sport.RUN,
        clubType: initialData?.clubType || ClubType.COMMUNITY,
        verified: initialData?.verified || false,
        website: initialData?.website || '',
        joinUrl: initialData?.joinUrl || '',
        instagram: initialData?.instagram || '',
        facebook: initialData?.facebook || '',
        twitter: initialData?.twitter || '',
        strava: initialData?.strava || '',
        youtube: initialData?.youtube || '',
        email: initialData?.email || '',
        phone: initialData?.phone || '',
        sourceUrls: initialData?.sourceUrls || [],
        dataQualityStatus: initialData?.dataQualityStatus || DataQualityStatus.NEEDS_INPUT,
        featured: initialData?.featured || false,
    });

    const [sourceUrlInput, setSourceUrlInput] = useState('');

    const addSourceUrl = () => {
        if (sourceUrlInput && sourceUrlInput.startsWith('http')) {
            setFormData({
                ...formData,
                sourceUrls: [...formData.sourceUrls, sourceUrlInput]
            });
            setSourceUrlInput('');
        }
    };

    const removeSourceUrl = (index: number) => {
        const newSources = [...formData.sourceUrls];
        newSources.splice(index, 1);
        setFormData({ ...formData, sourceUrls: newSources });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const url = isEditing ? `/api/admin/clubs/${initialData.id}` : '/api/admin/clubs';
            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || `Failed to ${isEditing ? 'update' : 'create'} club`);
            }

            router.push('/admin/clubs');
            router.refresh();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="mx-auto max-w-5xl space-y-8 pb-20">
            {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
                    {error}
                </div>
            )}

            <div className="grid gap-8 lg:grid-cols-3">
                {/* Main Info */}
                <div className="lg:col-span-2 space-y-8">
                    <FormSection title="Basic Information" description="Identity and details">
                        <div className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-charcoal">
                                    Club Name <span className="text-red-400">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full rounded-xl admin-input px-4 py-2.5"
                                    placeholder="e.g., Mumbai Road Runners"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-charcoal">Tagline</label>
                                <input
                                    type="text"
                                    value={formData.tagline}
                                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                                    className="w-full rounded-xl admin-input px-4 py-2.5"
                                    placeholder="e.g., Run for Glory"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-charcoal">
                                    Description <span className="text-red-400">*</span>
                                </label>
                                <textarea
                                    required
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={6}
                                    className="w-full rounded-xl admin-input px-4 py-2.5"
                                    placeholder="Tell the community about this club..."
                                />
                            </div>
                        </div>
                    </FormSection>

                    <FormSection title="Categorization" description="How people will find this club">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-charcoal">Primary Sport</label>
                                <select
                                    value={formData.primarySport}
                                    onChange={(e) => setFormData({ ...formData, primarySport: e.target.value as Sport })}
                                    className="w-full rounded-xl admin-input px-4 py-2.5"
                                >
                                    {Object.values(Sport).map((sport) => (
                                        <option key={sport} value={sport}>{sport}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-charcoal">Club Type</label>
                                <select
                                    value={formData.clubType}
                                    onChange={(e) => setFormData({ ...formData, clubType: e.target.value as ClubType })}
                                    className="w-full rounded-xl admin-input px-4 py-2.5"
                                >
                                    {Object.values(ClubType).map((type) => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </FormSection>

                    <FormSection title="Location" description="City and geography">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-charcoal flex items-center gap-2">
                                    <MapPin className="h-4 w-4" /> Display Location
                                </label>
                                <input
                                    type="text"
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    className="w-full rounded-xl admin-input px-4 py-2.5"
                                    placeholder="e.g., Juhu, Mumbai"
                                />
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-medium text-charcoal">City</label>
                                <input
                                    type="text"
                                    value={formData.city}
                                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                    className="w-full rounded-xl admin-input px-4 py-2.5"
                                    placeholder="e.g., Mumbai"
                                />
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-medium text-charcoal">State</label>
                                <input
                                    type="text"
                                    value={formData.state}
                                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                    className="w-full rounded-xl admin-input px-4 py-2.5"
                                    placeholder="e.g., Maharashtra"
                                />
                            </div>
                        </div>
                    </FormSection>

                    <FormSection title="Contact & Media" description="Online presence">
                        <div className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-charcoal flex items-center gap-2">
                                        <Mail className="h-4 w-4" /> Email
                                    </label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full rounded-xl admin-input px-4 py-2.5"
                                        placeholder="club@example.com"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-charcoal flex items-center gap-2">
                                        <Phone className="h-4 w-4" /> Phone
                                    </label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full rounded-xl admin-input px-4 py-2.5"
                                        placeholder="+91..."
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-charcoal flex items-center gap-2">
                                        <Globe className="h-4 w-4" /> Official Website
                                    </label>
                                    <input
                                        type="url"
                                        value={formData.website}
                                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                                        className="w-full rounded-xl admin-input px-4 py-2.5"
                                        placeholder="https://..."
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-charcoal flex items-center gap-2">
                                        <Link2 className="h-4 w-4" /> Join/Follow URL
                                    </label>
                                    <input
                                        type="url"
                                        value={formData.joinUrl}
                                        onChange={(e) => setFormData({ ...formData, joinUrl: e.target.value })}
                                        className="w-full rounded-xl admin-input px-4 py-2.5"
                                        placeholder="Link to signup or membership..."
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-charcoal flex items-center gap-2">
                                        <Instagram className="h-4 w-4" /> Instagram
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.instagram}
                                        onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                                        className="w-full rounded-xl admin-input px-4 py-2.5"
                                        placeholder="URL or @handle"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-charcoal flex items-center gap-2">
                                        <Facebook className="h-4 w-4" /> Facebook
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.facebook}
                                        onChange={(e) => setFormData({ ...formData, facebook: e.target.value })}
                                        className="w-full rounded-xl admin-input px-4 py-2.5"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-charcoal flex items-center gap-2">
                                        <Twitter className="h-4 w-4" /> X/Twitter
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.twitter}
                                        onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                                        className="w-full rounded-xl admin-input px-4 py-2.5"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-charcoal flex items-center gap-2">
                                        <ExternalLink className="h-4 w-4" /> Strava
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.strava}
                                        onChange={(e) => setFormData({ ...formData, strava: e.target.value })}
                                        className="w-full rounded-xl admin-input px-4 py-2.5"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-charcoal flex items-center gap-2">
                                        <Youtube className="h-4 w-4" /> YouTube
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.youtube}
                                        onChange={(e) => setFormData({ ...formData, youtube: e.target.value })}
                                        className="w-full rounded-xl admin-input px-4 py-2.5"
                                    />
                                </div>
                            </div>
                        </div>
                    </FormSection>
                </div>

                {/* Sidebar Controls */}
                <div className="space-y-8">
                    <FormSection title="Status & Verification" description="Admin controls">
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <label className="text-sm font-medium text-charcoal">Verified Club</label>
                                    <p className="text-xs text-charcoal/50">Show blue verification badge</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, verified: !formData.verified })}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.verified ? 'bg-primary' : 'bg-charcoal/20'}`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.verified ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <label className="text-sm font-medium text-charcoal">Featured</label>
                                    <p className="text-xs text-charcoal/50">Show in featured sections</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, featured: !formData.featured })}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.featured ? 'bg-primary' : 'bg-charcoal/20'}`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.featured ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-charcoal">Data Quality</label>
                                <select
                                    value={formData.dataQualityStatus}
                                    onChange={(e) => setFormData({ ...formData, dataQualityStatus: e.target.value as DataQualityStatus })}
                                    className="w-full rounded-xl admin-input px-4 py-1.5 text-sm"
                                >
                                    {Object.values(DataQualityStatus).map((status) => (
                                        <option key={status} value={status}>{status}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </FormSection>

                    <FormSection title="Images" description="Logos and banners">
                        <div className="space-y-6">
                            <ImageUpload
                                value={formData.logo}
                                onChange={(url) => setFormData({ ...formData, logo: url })}
                                folder="clubs"
                                label="Club Logo"
                            />
                            <ImageUpload
                                value={formData.coverImage}
                                onChange={(url) => setFormData({ ...formData, coverImage: url })}
                                folder="clubs"
                                label="Cover Image"
                            />
                        </div>
                    </FormSection>

                    <FormSection title="Data Quality Tracking" description="Records of info sources">
                        <div className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-charcoal text-xs uppercase tracking-wider">Source URLs</label>
                                <div className="flex gap-2">
                                    <input
                                        type="url"
                                        value={sourceUrlInput}
                                        onChange={(e) => setSourceUrlInput(e.target.value)}
                                        placeholder="https://..."
                                        className="flex-1 rounded-lg border border-charcoal/10 px-3 py-1.5 text-sm outline-none focus:border-primary/50"
                                    />
                                    <button
                                        type="button"
                                        onClick={addSourceUrl}
                                        className="rounded-lg bg-charcoal px-3 py-1.5 text-xs font-bold text-white hover:bg-primary transition-colors"
                                    >
                                        Add
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                                {formData.sourceUrls.map((url: string, index: number) => (
                                    <div key={index} className="group relative flex items-center justify-between rounded-lg bg-warm-beige/30 p-2 text-[10px] text-charcoal/60">
                                        <span className="truncate pr-4">{url}</span>
                                        <button
                                            type="button"
                                            onClick={() => removeSourceUrl(index)}
                                            className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </FormSection>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="sticky bottom-8 z-20 flex items-center justify-end gap-4 rounded-3xl border border-charcoal/10 bg-white/80 p-6 shadow-2xl backdrop-blur-xl">
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="rounded-xl border border-charcoal/20 bg-white px-8 py-4 font-bold text-charcoal transition-all hover:bg-light-grey"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary-ac flex items-center gap-3 px-10 py-4 shadow-xl disabled:opacity-50"
                >
                    {loading ? (
                        <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            {isEditing ? 'Updating...' : 'Creating...'}
                        </>
                    ) : (
                        <>
                            <Save className="h-5 w-5" />
                            {isEditing ? 'Save Changes' : 'Publish Club'}
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
