'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Link from 'next/link';
import { ArrowLeft, Save, Plus, X } from 'lucide-react';

export default function NewExpertPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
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

    const addSpecialty = () => {
        if (specialtyInput.trim() && !formData.specialties.includes(specialtyInput.trim())) {
            setFormData({ ...formData, specialties: [...formData.specialties, specialtyInput.trim()] });
            setSpecialtyInput('');
        }
    };

    const removeSpecialty = (specialty: string) => {
        setFormData({ ...formData, specialties: formData.specialties.filter(s => s !== specialty) });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/admin/experts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!res.ok) throw new Error('Failed to create expert');

            toast.success('Expert created successfully!');
            router.push('/admin/experts');
        } catch (error) {
            toast.error('Failed to create expert');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link
                    href="/admin/experts"
                    className="rounded-lg border border-white/10 bg-white/5 p-2 text-white hover:bg-white/10"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <div>
                    <h1 className="text-3xl font-bold text-white">Add New Expert</h1>
                    <p className="mt-1 text-gray-400">Create a new fitness expert profile</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                    <h2 className="mb-4 text-lg font-semibold text-white">Basic Information</h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Name *</label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                                placeholder="John Doe"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300">Title *</label>
                            <input
                                type="text"
                                required
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                                placeholder="Running Coach, Nutritionist, etc."
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300">Bio</label>
                            <textarea
                                rows={4}
                                value={formData.bio}
                                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                                placeholder="Tell us about the expert..."
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300">Profile Image URL</label>
                            <input
                                type="url"
                                value={formData.image}
                                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                                placeholder="https://example.com/photo.jpg"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300">Experience</label>
                            <input
                                type="text"
                                value={formData.experience}
                                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                                placeholder="10 years"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300">Specialties</label>
                            <div className="mt-1 flex gap-2">
                                <input
                                    type="text"
                                    value={specialtyInput}
                                    onChange={(e) => setSpecialtyInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecialty())}
                                    className="flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                                    placeholder="e.g., Marathon Training"
                                />
                                <button
                                    type="button"
                                    onClick={addSpecialty}
                                    className="rounded-lg bg-purple-500 px-4 py-2 text-white hover:bg-purple-600"
                                >
                                    <Plus className="h-5 w-5" />
                                </button>
                            </div>
                            {formData.specialties.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {formData.specialties.map((specialty) => (
                                        <span
                                            key={specialty}
                                            className="flex items-center gap-1 rounded-full bg-purple-500/20 px-3 py-1 text-sm text-purple-300"
                                        >
                                            {specialty}
                                            <button
                                                type="button"
                                                onClick={() => removeSpecialty(specialty)}
                                                className="hover:text-white"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                    <h2 className="mb-4 text-lg font-semibold text-white">Contact & Social Media</h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Email</label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                                placeholder="expert@example.com"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300">Phone</label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                                placeholder="+91 98765 43210"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300">Instagram</label>
                            <input
                                type="text"
                                value={formData.instagram}
                                onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                                placeholder="@expertname"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300">Facebook</label>
                            <input
                                type="text"
                                value={formData.facebook}
                                onChange={(e) => setFormData({ ...formData, facebook: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                                placeholder="facebook.com/expertname"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300">Twitter</label>
                            <input
                                type="text"
                                value={formData.twitter}
                                onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                                placeholder="@expertname"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300">LinkedIn</label>
                            <input
                                type="text"
                                value={formData.linkedin}
                                onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white placeholder:text-gray-500 focus:border-purple-500 focus:outline-none"
                                placeholder="linkedin.com/in/expertname"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 px-6 py-3 font-semibold text-white hover:from-purple-600 hover:to-pink-600 disabled:opacity-50"
                    >
                        <Save className="h-5 w-5" />
                        {loading ? 'Creating...' : 'Create Expert'}
                    </button>
                    <Link
                        href="/admin/experts"
                        className="rounded-lg border border-white/10 bg-white/5 px-6 py-3 font-semibold text-white hover:bg-white/10"
                    >
                        Cancel
                    </Link>
                </div>
            </form>
        </div>
    );
}
