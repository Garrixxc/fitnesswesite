'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { User, Phone, MapPin, Heart, FileText, Shield, Briefcase } from 'lucide-react';

interface ProfileFormProps {
    user: any;
}

export default function ProfileEditForm({ user }: ProfileFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: user.name || '',
        phone: user.phone || '',
        dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
        gender: user.gender || '',
        nationality: user.nationality || 'Indian',

        // Address
        addressLine1: user.addressLine1 || '',
        addressLine2: user.addressLine2 || '',
        city: user.city || '',
        state: user.state || '',
        country: user.country || 'India',
        pincode: user.pincode || '',

        // Emergency Contact
        emergencyContactName: user.emergencyContactName || '',
        emergencyContactPhone: user.emergencyContactPhone || '',
        emergencyContactRelation: user.emergencyContactRelation || '',

        // Medical
        bloodGroup: user.bloodGroup || '',
        medicalConditions: user.medicalConditions || '',
        allergies: user.allergies || '',
        medications: user.medications || '',

        // ID Proof
        idProofType: user.idProofType || '',
        idProofNumber: user.idProofNumber || '',

        // Race Preferences
        tshirtSize: user.tshirtSize || '',
        runningCategory: user.runningCategory || '',

        // Professional
        occupation: user.occupation || '',
        organization: user.organization || '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/account/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!res.ok) throw new Error('Failed to update profile');

            toast.success('Profile updated successfully!');
            router.refresh();
        } catch (error) {
            toast.error('Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information */}
            <section className="rounded-2xl border border-charcoal/10 bg-warm-beige/30 p-6 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-charcoal/5">
                        <User className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-charcoal">Basic Information</h3>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Full Name *</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Phone Number *</label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Date of Birth *</label>
                        <input
                            type="date"
                            name="dateOfBirth"
                            value={formData.dateOfBirth}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Gender *</label>
                        <select
                            name="gender"
                            value={formData.gender}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        >
                            <option value="">Select Gender</option>
                            <option value="MALE">Male</option>
                            <option value="FEMALE">Female</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Nationality</label>
                        <input
                            type="text"
                            name="nationality"
                            value={formData.nationality}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                </div>
            </section>

            {/* Address Details */}
            <section className="rounded-2xl border border-charcoal/10 bg-warm-beige/30 p-6 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-charcoal/5">
                        <MapPin className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-charcoal">Address Details</h3>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Address Line 1 *</label>
                        <input
                            type="text"
                            name="addressLine1"
                            value={formData.addressLine1}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Address Line 2</label>
                        <input
                            type="text"
                            name="addressLine2"
                            value={formData.addressLine2}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">City *</label>
                        <input
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">State *</label>
                        <input
                            type="text"
                            name="state"
                            value={formData.state}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Country *</label>
                        <input
                            type="text"
                            name="country"
                            value={formData.country}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">PIN Code *</label>
                        <input
                            type="text"
                            name="pincode"
                            value={formData.pincode}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                </div>
            </section>

            {/* Emergency Contact */}
            <section className="rounded-2xl border border-charcoal/10 bg-warm-beige/30 p-6 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-charcoal/5">
                        <Phone className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold tracking-tight text-charcoal">Emergency Contact</h3>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-charcoal/40">Required for race registration</p>
                    </div>
                </div>
                <div className="grid gap-6 sm:grid-cols-3">
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Contact Name *</label>
                        <input
                            type="text"
                            name="emergencyContactName"
                            value={formData.emergencyContactName}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Contact Phone *</label>
                        <input
                            type="tel"
                            name="emergencyContactPhone"
                            value={formData.emergencyContactPhone}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Relation *</label>
                        <input
                            type="text"
                            name="emergencyContactRelation"
                            value={formData.emergencyContactRelation}
                            onChange={handleChange}
                            required
                            placeholder="e.g., Spouse"
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                </div>
            </section>

            {/* Medical Information */}
            <section className="rounded-2xl border border-charcoal/10 bg-warm-beige/30 p-6 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-charcoal/5">
                        <Heart className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-charcoal">Medical Information</h3>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Blood Group *</label>
                        <select
                            name="bloodGroup"
                            value={formData.bloodGroup}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        >
                            <option value="">Select Blood Group</option>
                            <option value="A+">A+</option>
                            <option value="A-">A-</option>
                            <option value="B+">B+</option>
                            <option value="B-">B-</option>
                            <option value="AB+">AB+</option>
                            <option value="AB-">AB-</option>
                            <option value="O+">O+</option>
                            <option value="O-">O-</option>
                        </select>
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Medical Conditions</label>
                        <textarea
                            name="medicalConditions"
                            value={formData.medicalConditions}
                            onChange={handleChange}
                            rows={2}
                            placeholder="Any medical conditions..."
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Allergies</label>
                        <input
                            type="text"
                            name="allergies"
                            value={formData.allergies}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Medications</label>
                        <input
                            type="text"
                            name="medications"
                            value={formData.medications}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                </div>
            </section>

            {/* ID Proof */}
            <section className="rounded-2xl border border-charcoal/10 bg-warm-beige/30 p-6 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-charcoal/5">
                        <Shield className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-charcoal">ID Proof</h3>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">ID Type *</label>
                        <select
                            name="idProofType"
                            value={formData.idProofType}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        >
                            <option value="">Select ID Type</option>
                            <option value="AADHAAR">Aadhaar Card</option>
                            <option value="PASSPORT">Passport</option>
                            <option value="DRIVING_LICENSE">Driving License</option>
                            <option value="PAN">PAN Card</option>
                        </select>
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">ID Number *</label>
                        <input
                            type="text"
                            name="idProofNumber"
                            value={formData.idProofNumber}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                </div>
            </section>

            {/* Race Preferences */}
            <section className="rounded-2xl border border-charcoal/10 bg-warm-beige/30 p-6 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-charcoal/5">
                        <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-charcoal">Race Preferences</h3>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">T-Shirt Size *</label>
                        <select
                            name="tshirtSize"
                            value={formData.tshirtSize}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        >
                            <option value="">Select Size</option>
                            <option value="XS">XS</option>
                            <option value="S">S</option>
                            <option value="M">M</option>
                            <option value="L">L</option>
                            <option value="XL">XL</option>
                            <option value="XXL">XXL</option>
                            <option value="XXXL">XXXL</option>
                        </select>
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Running Category</label>
                        <select
                            name="runningCategory"
                            value={formData.runningCategory}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        >
                            <option value="">Select Category</option>
                            <option value="BEGINNER">Beginner</option>
                            <option value="INTERMEDIATE">Intermediate</option>
                            <option value="ADVANCED">Advanced</option>
                            <option value="ELITE">Elite</option>
                        </select>
                    </div>
                </div>
            </section>

            {/* Professional Info */}
            <section className="rounded-2xl border border-charcoal/10 bg-warm-beige/30 p-6 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-charcoal/5">
                        <Briefcase className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-charcoal">Professional Info</h3>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Occupation</label>
                        <input
                            type="text"
                            name="occupation"
                            value={formData.occupation}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Organization</label>
                        <input
                            type="text"
                            name="organization"
                            value={formData.organization}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-charcoal/10 bg-white px-4 py-2.5 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        />
                    </div>
                </div>
            </section>

            {/* Submit Button */}
            <div className="flex justify-end pt-4 pb-10">
                <button
                    type="submit"
                    disabled={loading}
                    className="group relative flex items-center justify-center gap-2 overflow-hidden rounded-full bg-charcoal px-10 py-4 text-sm font-bold text-white transition-all hover:pr-12 active:scale-95 disabled:opacity-50"
                >
                    <span className="relative z-10">{loading ? 'Saving...' : 'Save Profile Details'}</span>
                    <div className="absolute right-4 translate-x-4 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100">
                        →
                    </div>
                </button>
            </div>
        </form>
    );
}
