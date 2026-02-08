'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Mail, MapPin, Send, CheckCircle2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

function ContactForm() {
    const searchParams = useSearchParams();
    const type = searchParams.get('type');

    const [activeType, setActiveType] = useState(type || 'general');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

    const subjects = {
        general: 'General Inquiry',
        event: 'List an Event',
        club: 'List a Club',
        expert: 'Join as an Expert',
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setStatus('loading');

        // Simulate API call
        setTimeout(() => {
            setStatus('success');
        }, 1500);
    };

    if (status === 'success') {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary mb-8">
                    <CheckCircle2 className="h-10 w-10" />
                </div>
                <h2 className="text-3xl font-bold text-charcoal">Message Sent!</h2>
                <p className="mt-4 text-charcoal/60 max-w-sm">
                    Thanks for reaching out. We've received your request and our team will get back to you within 24-48 hours.
                </p>
                <button
                    onClick={() => setStatus('idle')}
                    className="mt-10 font-bold text-primary hover:underline flex items-center gap-2"
                >
                    Send another message <ArrowRight className="h-4 w-4" />
                </button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in">
            <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-3">
                    <label className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Request Type</label>
                    <select
                        value={activeType}
                        onChange={(e) => setActiveType(e.target.value)}
                        className="w-full rounded-2xl border border-charcoal/10 bg-warm-beige/20 px-6 py-4 font-bold text-charcoal outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary"
                    >
                        {Object.entries(subjects).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                        ))}
                    </select>
                </div>
                <div className="space-y-3">
                    <label className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Your Name</label>
                    <input
                        required
                        type="text"
                        placeholder="Usain Bolt"
                        className="w-full rounded-2xl border border-charcoal/10 bg-warm-beige/20 px-6 py-4 font-bold text-charcoal outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                </div>
            </div>

            <div className="space-y-3">
                <label className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Email Address</label>
                <input
                    required
                    type="email"
                    placeholder="usain.bolt@speedster.com"
                    className="w-full rounded-2xl border border-charcoal/10 bg-warm-beige/20 px-6 py-4 font-bold text-charcoal outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary"
                />
            </div>

            <div className="space-y-3">
                <label className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Message</label>
                <textarea
                    required
                    rows={5}
                    placeholder="Tell us more about your request..."
                    className="w-full rounded-[2rem] border border-charcoal/10 bg-warm-beige/20 px-6 py-4 font-bold text-charcoal outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary"
                ></textarea>
            </div>

            <button
                type="submit"
                disabled={status === 'loading'}
                className="group flex w-full items-center justify-center gap-3 rounded-full bg-charcoal py-6 text-lg font-bold text-white transition-all hover:bg-primary active:scale-95 disabled:opacity-50"
            >
                {status === 'loading' ? 'Sending...' : (
                    <>
                        Send Message
                        <Send className="h-5 w-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </>
                )}
            </button>
        </form>
    );
}

export default function ContactPage() {
    return (
        <div className="min-h-screen bg-warm-beige/30 text-charcoal">
            {/* Header */}
            <section className="relative overflow-hidden border-b border-charcoal/10 bg-white pb-16 pt-12 md:pb-24 md:pt-20">
                <div className="absolute inset-0 -z-10 bg-grid-light opacity-60" />
                <div className="mx-auto max-w-7xl px-6">
                    <div className="text-center">
                        <h1 className="text-5xl font-bold tracking-tight text-charcoal sm:text-7xl lg:text-8xl">
                            Get in <span className="font-handwriting text-primary">Touch</span>
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-xl text-charcoal/60">
                            Have a question or want to list your community on AthleteCult? We're here to help you grow.
                        </p>
                    </div>
                </div>
            </section>

            <section className="px-6 py-16 md:py-24">
                <div className="mx-auto max-w-6xl">
                    <div className="grid gap-16 lg:grid-cols-2">

                        {/* Contact Info */}
                        <div className="space-y-12">
                            <div className="space-y-6">
                                <h2 className="text-3xl font-bold">Why join the Cult?</h2>
                                <p className="text-lg text-charcoal/60 leading-relaxed">
                                    Join India's fastest growing fitness ecosystem. Whether you're an event organizer, a club leader, or an elite coach, we provide the platform to reach thousands of dedicated athletes.
                                </p>
                            </div>

                            <div className="grid gap-8 sm:grid-cols-2">
                                <div className="rounded-3xl border border-charcoal/5 bg-white p-8 shadow-xl shadow-charcoal/5">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4">
                                        <Mail className="h-6 w-6" />
                                    </div>
                                    <h3 className="font-bold">Email Us</h3>
                                    <p className="mt-2 text-sm text-charcoal/50">Support & Inquiries</p>
                                    <a href="mailto:support@athletecult.com" className="mt-4 block font-bold text-primary hover:underline">
                                        support@athletecult.com
                                    </a>
                                </div>
                                <div className="rounded-3xl border border-charcoal/5 bg-white p-8 shadow-xl shadow-charcoal/5">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4">
                                        <MapPin className="h-6 w-6" />
                                    </div>
                                    <h3 className="font-bold">Location</h3>
                                    <p className="mt-2 text-sm text-charcoal/50">HQ Base</p>
                                    <p className="mt-4 font-bold text-charcoal">
                                        Bangalore, India
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-[2.5rem] bg-charcoal p-10 text-white">
                                <h3 className="text-xl font-bold">Quick FAQ</h3>
                                <div className="mt-8 space-y-6">
                                    <div>
                                        <h4 className="font-bold text-primary">How long does listing take?</h4>
                                        <p className="mt-2 text-sm text-white/60">Most requests are reviewed and live within 48 hours of verification.</p>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-primary">Are there any fees?</h4>
                                        <p className="mt-2 text-sm text-white/60">Basic listings for clubs and experts are free. Premium event features may apply.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Form */}
                        <div className="rounded-[3rem] border border-charcoal/10 bg-white p-8 md:p-16 shadow-2xl shadow-charcoal/5">
                            <Suspense fallback={<div>Loading form...</div>}>
                                <ContactForm />
                            </Suspense>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
}
