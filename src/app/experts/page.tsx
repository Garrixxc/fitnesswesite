import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import Image from 'next/image';
import Link from 'next/link';
import { Award, Mail, Phone, Instagram, Facebook, Twitter, Linkedin } from 'lucide-react';

export const metadata: Metadata = {
    title: "Fitness Experts, Coaches & Nutritionists",
    description: "Connect with certified professionals to elevate your performance. From marathon coaching to sports nutrition, find the right expert for your fitness journey.",
    alternates: {
        canonical: '/experts',
    },
};

export const revalidate = 60;

export default async function ExpertsPage() {
    const experts = await prisma.expert.findMany({
        orderBy: { createdAt: 'desc' },
    });

    return (
        <div className="min-h-screen bg-warm-beige/30 text-charcoal">
            {/* Hero Section */}
            <section className="relative overflow-hidden border-b border-charcoal/10 bg-white pb-12 pt-12 md:pb-16 md:pt-20">
                <div className="absolute inset-0 -z-10 bg-grid-light opacity-60" />
                <div className="relative mx-auto max-w-7xl px-6">
                    <div className="text-center">
                        <h1 className="text-5xl font-bold tracking-tight text-charcoal sm:text-7xl lg:text-8xl">
                            Meet Our <span className="font-handwriting text-primary">Experts</span>
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-xl text-charcoal/60">
                            Connect with certified coaches, nutritionists, and sports professionals who can help you achieve your fitness goals.
                        </p>
                    </div>
                </div>
            </section>

            {/* Experts Grid */}
            <section className="px-6 py-16 md:py-24">
                <div className="mx-auto max-w-7xl">
                    {experts.length === 0 ? (
                        <div className="rounded-[2rem] border border-charcoal/10 bg-white p-16 text-center shadow-2xl shadow-charcoal/5">
                            <svg className="mx-auto h-24 w-24 text-charcoal/10" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                <circle cx="48" cy="32" r="18" stroke="currentColor" strokeWidth="3" />
                                <path d="M16 80c0-17.673 14.327-32 32-32s32 14.327 32 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                                <path d="M62 44l6 6-6 6M34 44l-6 6 6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <h3 className="mt-6 text-2xl font-bold text-charcoal">Expert Coaches Coming Soon</h3>
                            <p className="mt-3 max-w-md mx-auto text-charcoal/50 leading-relaxed">
                                We&apos;re curating a roster of certified coaches, nutritionists, and sports professionals.
                                Want to be listed? Reach out at{' '}
                                <a href="mailto:hello@athletecult.com" className="font-semibold text-primary hover:underline">hello@athletecult.com</a>
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                            {experts.map((expert) => (
                                <div
                                    key={expert.id}
                                    className="group relative flex flex-col overflow-hidden rounded-[2.5rem] border border-charcoal/10 bg-white shadow-2xl shadow-charcoal/5 transition-all hover:shadow-charcoal/10 hover:-translate-y-1"
                                >
                                    {/* Expert Image */}
                                    {expert.image && (
                                        <div className="relative aspect-square overflow-hidden bg-warm-beige/20">
                                            <Image
                                                src={expert.image}
                                                alt={expert.name}
                                                fill
                                                className="object-cover transition-transform duration-500 group-hover:scale-110"
                                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                                        </div>
                                    )}

                                    <div className="flex flex-1 flex-col p-8">
                                        {/* Name & Title */}
                                        <h3 className="text-2xl font-bold text-charcoal transition-colors group-hover:text-primary">
                                            {expert.name}
                                        </h3>
                                        <p className="mt-2 text-sm font-bold uppercase tracking-widest text-accent">{expert.title}</p>

                                        {/* Experience */}
                                        {expert.experience && (
                                            <div className="mt-4 inline-flex w-fit items-center gap-2 rounded-xl bg-primary/10 px-4 py-2 text-sm font-bold text-primary">
                                                <Award className="h-4 w-4" />
                                                {expert.experience} experience
                                            </div>
                                        )}

                                        {/* Bio */}
                                        {expert.bio && (
                                            <p className="mt-6 line-clamp-3 text-sm leading-relaxed text-charcoal/60">
                                                {expert.bio}
                                            </p>
                                        )}

                                        {/* Specialties */}
                                        {expert.specialties && expert.specialties.length > 0 && (
                                            <div className="mt-6 flex flex-wrap gap-2">
                                                {expert.specialties.slice(0, 3).map((specialty, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="rounded-full border border-charcoal/5 bg-warm-beige/30 px-3 py-1 text-xs font-bold text-charcoal/60"
                                                    >
                                                        {specialty}
                                                    </span>
                                                ))}
                                                {expert.specialties.length > 3 && (
                                                    <span className="rounded-full border border-charcoal/5 bg-warm-beige/30 px-3 py-1 text-xs font-bold text-charcoal/30">
                                                        +{expert.specialties.length - 3} more
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        <div className="mt-auto pt-8">
                                            {/* Contact & Social */}
                                            <div className="space-y-4 border-t border-charcoal/5 pt-6">
                                                {/* Email & Phone */}
                                                <div className="space-y-3">
                                                    {expert.email && (
                                                        <a
                                                            href={`mailto:${expert.email}`}
                                                            className="flex items-center gap-3 text-sm font-medium text-charcoal/60 transition-colors hover:text-primary"
                                                        >
                                                            <Mail className="h-4 w-4 text-primary/40" />
                                                            {expert.email}
                                                        </a>
                                                    )}
                                                    {expert.phone && (
                                                        <a
                                                            href={`tel:${expert.phone}`}
                                                            className="flex items-center gap-3 text-sm font-medium text-charcoal/60 transition-colors hover:text-primary"
                                                        >
                                                            <Phone className="h-4 w-4 text-primary/40" />
                                                            {expert.phone}
                                                        </a>
                                                    )}
                                                </div>

                                                {/* Social Links */}
                                                <div className="flex gap-3">
                                                    {expert.instagram && (
                                                        <a
                                                            href={expert.instagram}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex h-10 w-10 items-center justify-center rounded-xl bg-warm-beige/50 text-charcoal transition-all hover:bg-primary-500 hover:text-white"
                                                        >
                                                            <Instagram className="h-4 w-4" />
                                                        </a>
                                                    )}
                                                    {expert.facebook && (
                                                        <a
                                                            href={expert.facebook}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex h-10 w-10 items-center justify-center rounded-xl bg-warm-beige/50 text-charcoal transition-all hover:bg-primary-500 hover:text-white"
                                                        >
                                                            <Facebook className="h-4 w-4" />
                                                        </a>
                                                    )}
                                                    {expert.twitter && (
                                                        <a
                                                            href={expert.twitter}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex h-10 w-10 items-center justify-center rounded-xl bg-warm-beige/50 text-charcoal transition-all hover:bg-primary-500 hover:text-white"
                                                        >
                                                            <Twitter className="h-4 w-4" />
                                                        </a>
                                                    )}
                                                    {expert.linkedin && (
                                                        <a
                                                            href={expert.linkedin}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex h-10 w-10 items-center justify-center rounded-xl bg-warm-beige/50 text-charcoal transition-all hover:bg-primary-500 hover:text-white"
                                                        >
                                                            <Linkedin className="h-4 w-4" />
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* CTA Section */}
            <section className="px-6 py-20 md:py-32">
                <div className="mx-auto max-w-5xl rounded-[3rem] bg-charcoal p-12 text-center shadow-2xl md:p-24">
                    <div className="flex justify-center mb-8">
                        <div className="flex h-20 w-20 items-center justify-center rounded-[2rem] bg-white shadow-2xl">
                            <Award className="h-10 w-10 text-primary" />
                        </div>
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight text-white md:text-5xl">
                        Are You a Fitness Professional?
                    </h2>
                    <p className="mx-auto mt-6 max-w-xl text-lg text-white/60">
                        Join our network of elite experts and help athletes elevate their performance to the next level.
                    </p>
                    <Link href="/contact?type=expert" className="mt-12 inline-flex items-center gap-3 rounded-full bg-white px-10 py-5 font-bold text-charcoal transition-all hover:bg-warm-beige active:scale-95">
                        Apply to Join the Cult
                    </Link>
                </div>
            </section>
        </div>
    );
}
