'use client';

import { useState } from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface InternalRegistrationFormProps {
    eventId: string;
    eventTitle: string;
    registrationTypes: {
        id: string;
        name: string;
        distanceKm: number | null;
        price: number;
    }[];
    initialData?: {
        name?: string;
        email?: string;
        phone?: string;
    };
}

export function InternalRegistrationForm({ eventId, eventTitle, registrationTypes, initialData }: InternalRegistrationFormProps) {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({
        name: initialData?.name || '',
        email: initialData?.email || '',
        phone: initialData?.phone || '',
        age: '',
        gender: '',
        city: '',
        emergencyContact: '',
        registrationTypeId: registrationTypes?.[0]?.id || '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch('/api/events/register/free', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    eventId,
                    gender: formData.gender.toUpperCase(),
                    age: formData.age.toString(),
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to register');
            }

            setSuccess(true);
            toast.success('Registration successful!');
        } catch (error: any) {
            toast.error(error.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="rounded-3xl border-2 border-emerald-500/20 bg-emerald-50 p-8 text-center animate-in fade-in zoom-in duration-500">
                <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" />
                <h3 className="mt-4 font-heading text-2xl font-bold text-charcoal">Registration Confirmed!</h3>
                <p className="mt-2 text-charcoal/70">
                    You have successfully registered for <strong>{eventTitle}</strong>.
                    Check your email for details.
                </p>
                <button
                    onClick={() => window.location.reload()}
                    className="mt-6 font-semibold text-charcoal underline underline-offset-4 hover:text-primary transition-colors"
                >
                    View Event Details
                </button>
            </div>
        );
    }

    return (
        <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm">
            <h3 className="font-heading text-xl font-bold text-charcoal mb-4">Internal Free Registration</h3>
            <p className="text-sm text-charcoal/60 mb-6">Enter your details to register for this event. It only takes a minute!</p>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-charcoal/50">Registration Category *</label>
                        <select
                            value={formData.registrationTypeId}
                            onChange={(e) => setFormData({ ...formData, registrationTypeId: e.target.value })}
                            required
                            className="w-full rounded-xl border border-charcoal/10 px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all appearance-none"
                        >
                            {registrationTypes.map((type) => (
                                <option key={type.id} value={type.id}>
                                    {type.name} {type.distanceKm ? `(${type.distanceKm} km)` : ''}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-charcoal/50">Full Name *</label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full rounded-xl border border-charcoal/10 px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                            placeholder="John Doe"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-charcoal/50">Email Address *</label>
                        <input
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full rounded-xl border border-charcoal/10 px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                            placeholder="john@example.com"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-charcoal/50">Phone Number *</label>
                        <input
                            type="tel"
                            required
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full rounded-xl border border-charcoal/10 px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                            placeholder="+91 98765 43210"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-charcoal/50">Age *</label>
                        <input
                            type="number"
                            required
                            value={formData.age}
                            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                            className="w-full rounded-xl border border-charcoal/10 px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                            placeholder="25"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-charcoal/50">Gender *</label>
                        <select
                            value={formData.gender}
                            onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                            required
                            className="w-full rounded-xl border border-charcoal/10 px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all appearance-none"
                        >
                            <option value="">Select Gender</option>
                            <option value="MALE">Male</option>
                            <option value="FEMALE">Female</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-charcoal/50">City *</label>
                        <input
                            type="text"
                            required
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            className="w-full rounded-xl border border-charcoal/10 px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                            placeholder="Mumbai"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-charcoal/50">Emergency Contact (Optional)</label>
                    <input
                        type="text"
                        value={formData.emergencyContact}
                        onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                        className="w-full rounded-xl border border-charcoal/10 px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
                        placeholder="Name - Phone"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-charcoal text-white px-6 py-4 font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all active:translate-y-0 disabled:opacity-50"
                >
                    {loading ? (
                        <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            Registering...
                        </>
                    ) : (
                        'Complete Registration'
                    )}
                </button>

                <div className="flex items-center gap-2 justify-center text-[10px] text-charcoal/40 uppercase tracking-widest font-bold">
                    <AlertCircle className="h-3 w-3" />
                    <span>By registering, you agree to the AthleteCult Terms</span>
                </div>
            </form>
        </div>
    );
}
