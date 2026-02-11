import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { Metadata, ResolvingMetadata } from 'next';
import Link from 'next/link';
import { MapPin, Globe, Mail, Phone, Instagram, Facebook, Twitter, ArrowLeft } from 'lucide-react';

export async function generateMetadata(
    { params }: { params: { slug: string } },
    parent: ResolvingMetadata
): Promise<Metadata> {
    const club = await prisma.club.findFirst({
        where: {
            OR: [
                { slug: params.slug },
                { id: params.slug },
            ],
        },
        select: { name: true, location: true }
    });

    if (!club) return {};

    return {
        title: `${club.name} | ${club.location} Fitness Community`,
        description: `Join ${club.name} in ${club.location}. Connect with local athletes, participate in club events, and grow your fitness network on AthleteCult.`,
        alternates: {
            canonical: `/clubs/${params.slug}`,
        },
    };
}

export default async function ClubDetailPage({ params }: { params: { slug: string } }) {
    const club = await prisma.club.findFirst({
        where: {
            OR: [
                { slug: params.slug },
                { id: params.slug },
            ],
        },
    });

    if (!club) {
        notFound();
    }

    return (
        <div className="min-h-screen bg-warm-beige/30 text-charcoal">
            {/* Header */}
            <section className="relative overflow-hidden border-b border-charcoal/10 bg-white pb-16 pt-12 md:pb-24 md:pt-20">
                <div className="absolute inset-0 -z-10 bg-grid-light opacity-60" />
                <div className="mx-auto max-w-5xl px-6">
                    <Link
                        href="/clubs"
                        className="group inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40 transition-colors hover:text-charcoal"
                    >
                        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Back to Clubs
                    </Link>

                    <div className="mt-10 flex flex-col items-center gap-8 sm:flex-row sm:items-end">
                        {/* Logo */}
                        {club.logo && (
                            <div className="relative h-40 w-40 overflow-hidden rounded-3xl bg-white shadow-2xl shadow-charcoal/5 ring-1 ring-charcoal/5">
                                <img
                                    src={club.logo}
                                    alt={club.name}
                                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
                                />
                            </div>
                        )}

                        {/* Info */}
                        <div className="flex-1 text-center sm:text-left">
                            <h1 className="text-4xl font-bold tracking-tight text-charcoal sm:text-6xl">{club.name}</h1>
                            {club.location && (
                                <div className="mt-4 flex items-center justify-center gap-2 text-charcoal/50 sm:justify-start">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-warm-beige/50">
                                        <MapPin className="h-4 w-4 text-primary" />
                                    </div>
                                    <span className="text-xl font-medium">{club.location}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Content */}
            <section className="px-6 py-16 md:py-24">
                <div className="mx-auto max-w-5xl space-y-12">
                    {/* Description */}
                    <div className="rounded-3xl border border-charcoal/10 bg-white p-8 shadow-2xl shadow-charcoal/5 md:p-12">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="h-1.5 w-8 rounded-full bg-primary" />
                            <h2 className="text-sm font-bold uppercase tracking-widest text-charcoal/40">About the Club</h2>
                        </div>
                        <p className="whitespace-pre-wrap text-xl leading-relaxed text-charcoal/80">
                            {club.description}
                        </p>
                    </div>

                    {/* Contact & Social */}
                    <div className="grid gap-12 sm:grid-cols-2">
                        {/* Contact Info */}
                        {(club.email || club.phone || club.website) && (
                            <div className="rounded-3xl border border-charcoal/10 bg-white p-8 shadow-2xl shadow-charcoal/5">
                                <h2 className="mb-6 text-xl font-bold tracking-tight text-charcoal">Get in Touch</h2>
                                <div className="space-y-4">
                                    {club.email && (
                                        <a
                                            href={`mailto:${club.email}`}
                                            className="group flex items-center gap-4 text-charcoal/70 transition-colors hover:text-primary"
                                        >
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warm-beige/50 group-hover:bg-primary/10 transition-colors">
                                                <Mail className="h-5 w-5 text-primary" />
                                            </div>
                                            <span className="font-medium">{club.email}</span>
                                        </a>
                                    )}
                                    {club.phone && (
                                        <a
                                            href={`tel:${club.phone}`}
                                            className="group flex items-center gap-4 text-charcoal/70 transition-colors hover:text-primary"
                                        >
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warm-beige/50 group-hover:bg-primary/10 transition-colors">
                                                <Phone className="h-5 w-5 text-primary" />
                                            </div>
                                            <span className="font-medium">{club.phone}</span>
                                        </a>
                                    )}
                                    {club.website && (
                                        <a
                                            href={club.website}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group flex items-center gap-4 text-charcoal/70 transition-colors hover:text-primary"
                                        >
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warm-beige/50 group-hover:bg-primary/10 transition-colors">
                                                <Globe className="h-5 w-5 text-primary" />
                                            </div>
                                            <span className="font-medium text-primary underline underline-offset-4">Visit Official Website</span>
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Social Media */}
                        {(club.instagram || club.facebook || club.twitter) && (
                            <div className="rounded-3xl border border-charcoal/10 bg-white p-8 shadow-2xl shadow-charcoal/5">
                                <h2 className="mb-6 text-xl font-bold tracking-tight text-charcoal">Social Presence</h2>
                                <div className="space-y-4">
                                    {club.instagram && (
                                        <a
                                            href={club.instagram.startsWith('http') ? club.instagram : `https://instagram.com/${club.instagram.replace('@', '')}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group flex items-center gap-4 text-charcoal/70 transition-colors hover:text-primary"
                                        >
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warm-beige/50 group-hover:bg-primary/10 transition-colors">
                                                <Instagram className="h-5 w-5 text-primary" />
                                            </div>
                                            <span className="font-medium">Instagram</span>
                                        </a>
                                    )}
                                    {club.facebook && (
                                        <a
                                            href={club.facebook.startsWith('http') ? club.facebook : `https://facebook.com/${club.facebook}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group flex items-center gap-4 text-charcoal/70 transition-colors hover:text-primary"
                                        >
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warm-beige/50 group-hover:bg-primary/10 transition-colors">
                                                <Facebook className="h-5 w-5 text-primary" />
                                            </div>
                                            <span className="font-medium">Facebook</span>
                                        </a>
                                    )}
                                    {club.twitter && (
                                        <a
                                            href={club.twitter.startsWith('http') ? club.twitter : `https://twitter.com/${club.twitter.replace('@', '')}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group flex items-center gap-4 text-charcoal/70 transition-colors hover:text-primary"
                                        >
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warm-beige/50 group-hover:bg-primary/10 transition-colors">
                                                <Twitter className="h-5 w-5 text-primary" />
                                            </div>
                                            <span className="font-medium">X (formerly Twitter)</span>
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Join CTA */}
                    <div className="relative overflow-hidden rounded-[2.5rem] bg-charcoal p-12 text-center shadow-2xl">
                        <div className="absolute inset-0 bg-grid-white opacity-[0.03]" />
                        <div className="relative z-10">
                            <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">Interested in joining {club.name}?</h2>
                            <p className="mx-auto mt-4 max-w-lg text-white/60">
                                Connect with the community and start your journey with one of the most active clubs.
                            </p>
                            <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
                                {club.website && (
                                    <a
                                        href={club.website}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 font-bold text-charcoal transition-all hover:pr-10 active:scale-95"
                                    >
                                        Visit Website
                                        <Globe className="h-5 w-5" />
                                    </a>
                                )}
                                <a
                                    href={`mailto:${club.email}`}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-8 py-4 font-bold text-white transition-colors hover:bg-white/5"
                                >
                                    Email Club
                                    <Mail className="h-5 w-5" />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
