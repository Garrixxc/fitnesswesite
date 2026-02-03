'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { FormSection } from '@/components/admin/FormSection';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { Loader2, Save, Plus, X } from 'lucide-react';

export default function EditExpertPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [specialtyInput, setSpecialtyInput] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        title: '',
        bio: '',
        image: '',
        specialties: [] as string[],
        experience: '',
        instagram: '',
        facebook: '',
        twitter: '',
        linkedin: '',
        email: '',
        phone: '',
    });

    // Fetch expert data
    useEffect(() => {
        const fetchExpert = async () => {
            try {
                const response = await fetch(`/api/admin/experts/${params.id}`);
                if (!response.ok) throw new Error('Failed to fetch expert');

                const expert = await response.json();
                setFormData({
                    name: expert.name || '',
                    title: expert.title || '',
                    bio: expert.bio || '',
                    image: expert.image || '',
                    specialties: expert.specialties || [],
                    experience: expert.experience?.toString() || '',
                    instagram: expert.instagram || '',
                    facebook: expert.facebook || '',
                    twitter: expert.twitter || '',
                    linkedin: expert.linkedin || '',
                    email: expert.email || '',
                    phone: expert.phone || '',
                });
            } catch (err: any) {
                setError(err.message);
            } finally {
                setFetching(false);
            }
        };

        fetchExpert();
    }, [params.id]);

    const addSpecialty = () => {
        if (specialtyInput.trim() && !formData.specialties.includes(specialtyInput.trim())) {
            setFormData({
                ...formData,
                specialties: [...formData.specialties, specialtyInput.trim()],
            });
            setSpecialtyInput('');
        }
    };

    const removeSpecialty = (index: number) => {
        setFormData({
            ...formData,
            specialties: formData.specialties.filter((_, i) => i !== index),
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/admin/experts/${params.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    experience: formData.experience ? parseInt(formData.experience) : null,
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to update expert');
            }

            router.push('/admin/experts');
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
                <AdminHeader title="Edit Expert" description="Update expert information" />
                <div className="flex min-h-[400px] items-center justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin text-accent" />
                </div>
            </>
        );
    }

    return (
        <>
            <AdminHeader title="Edit Expert" description="Update expert information" />

            <div className="p-8">
                <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6">
                    {error && (
                        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
                            {error}
                        </div>
                    )}

                    {/* Basic Information */}
                    <FormSection title="Basic Information" description="Expert profile details">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Full Name <span className="text-red-400">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                                    placeholder="John Doe"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Title/Role <span className="text-red-400">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                                    placeholder="e.g., Marathon Coach"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Bio <span className="text-red-400">*</span>
                            </label>
                            <textarea
                                required
                                value={formData.bio}
                                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                rows={4}
                                className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                                placeholder="Tell us about this expert..."
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Years of Experience
                            </label>
                            <input
                                type="number"
                                value={formData.experience}
                                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                                className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                                placeholder="10"
                            />
                        </div>
                    </FormSection>

                    {/* Profile Image */}
                    <FormSection title="Profile Image" description="Upload expert photo">
                        <ImageUpload
                            value={formData.image}
                            onChange={(url) => setFormData({ ...formData, image: url })}
                            folder="experts"
                            label="Profile Photo"
                        />
                    </FormSection>

                    {/* Specialties */}
                    <FormSection title="Specialties" description="Areas of expertise">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">Add Specialty</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={specialtyInput}
                                    onChange={(e) => setSpecialtyInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecialty())}
                                    className="flex-1 rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                                    placeholder="e.g., Marathon Training"
                                />
                                <button
                                    type="button"
                                    onClick={addSpecialty}
                                    className="rounded-xl bg-accent px-4 py-2.5 text-white transition-all hover:bg-accent/90"
                                >
                                    <Plus className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        {formData.specialties.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {formData.specialties.map((specialty, index) => (
                                    <span
                                        key={index}
                                        className="flex items-center gap-2 rounded-full bg-accent/20 px-3 py-1 text-sm text-accent"
                                    >
                                        {specialty}
                                        <button
                                            type="button"
                                            onClick={() => removeSpecialty(index)}
                                            className="hover:text-white"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </FormSection>

                    {/* Contact Information */}
                    <FormSection title="Contact Information" description="How to reach this expert">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                                    placeholder="expert@example.com"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Phone</label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                                    placeholder="+91 98765 43210"
                                />
                            </div>
                        </div>
                    </FormSection>

                    {/* Social Media */}
                    <FormSection title="Social Media" description="Social media profiles">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Instagram</label>
                                <input
                                    type="url"
                                    value={formData.instagram}
                                    onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                                    placeholder="https://instagram.com/..."
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Facebook</label>
                                <input
                                    type="url"
                                    value={formData.facebook}
                                    onChange={(e) => setFormData({ ...formData, facebook: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                                    placeholder="https://facebook.com/..."
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">Twitter</label>
                                <input
                                    type="url"
                                    value={formData.twitter}
                                    onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                                    placeholder="https://twitter.com/..."
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">LinkedIn</label>
                                <input
                                    type="url"
                                    value={formData.linkedin}
                                    onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                                    className="w-full rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-white placeholder-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                                    placeholder="https://linkedin.com/in/..."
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
                            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent to-accent/80 px-6 py-3 font-semibold text-white transition-all hover:shadow-lg hover:shadow-accent/20 disabled:opacity-50"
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
