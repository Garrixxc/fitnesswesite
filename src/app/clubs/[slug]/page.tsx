import { prisma } from '@/lib/prisma';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Metadata, ResolvingMetadata } from 'next';
import Link from 'next/link';
import {
    MapPin, Globe, Mail, Phone, Instagram, Facebook, Twitter,
    ArrowLeft, ShieldCheck, ExternalLink, Youtube,
    Info, Users, Trophy, MessageSquare
} from 'lucide-react';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }, parent: ResolvingMetadata): Promise<Metadata> {
    const params = await props.params;
    const club = await prisma.club.findFirst({
        where: {
            OR: [
                { slug: params.slug },
                { id: params.slug },
            ],
        },
        select: { name: true, city: true, tagline: true, description: true, primarySport: true, coverImage: true, logo: true }
    });

    if (!club) return {};

    const sportLabel = {
        RUN: 'Running', CYCLING: 'Cycling', SWIM: 'Swimming',
        TRIATHLON: 'Triathlon', TREK: 'Trekking', OTHER: 'Fitness',
    }[club.primarySport as string] ?? 'Fitness';

    const ogImage = club.coverImage || club.logo || '/banners/hero-run.jpg';
    const title = `${club.name}${club.city ? ` — ${sportLabel} Club in ${club.city}` : ` | ${sportLabel} Community`} | AthleteCult`;
    const description = club.description
        ? club.description.slice(0, 160)
        : `Join ${club.name} on AthleteCult. ${club.tagline || `Discover this ${sportLabel.toLowerCase()} community and connect with athletes.`}`;

    return {
        title,
        description,
        keywords: [
            club.name,
            `${sportLabel.toLowerCase()} club${club.city ? ` ${club.city}` : ''}`,
            `${sportLabel.toLowerCase()} community India`,
            'running club India',
        ].filter(Boolean) as string[],
        alternates: {
            canonical: `/clubs/${params.slug}`,
        },
        openGraph: {
            title,
            description,
            url: `/clubs/${params.slug}`,
            images: [{ url: ogImage, alt: club.name }],
        },
        twitter: {
            card: 'summary_large_image',
            title: `${club.name} | AthleteCult`,
            description,
            images: [ogImage],
        },
    };
}


export default async function ClubDetailPage(props: { params: Promise<{ slug: string }> }) {
    const params = await props.params;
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

    const socialLinks = [
        { id: 'instagram', icon: Instagram, label: 'Instagram', url: club.instagram },
        { id: 'facebook', icon: Facebook, label: 'Facebook', url: club.facebook },
        { id: 'twitter', icon: Twitter, label: 'X (Twitter)', url: club.twitter },
        { id: 'strava', icon: ExternalLink, label: 'Strava', url: club.strava },
        { id: 'youtube', icon: Youtube, label: 'YouTube', url: club.youtube },
        { id: 'website', icon: Globe, label: 'Website', url: club.website },
    ].filter(link => link.url);

    return (
        <div className="min-h-screen bg-warm-beige/30 text-charcoal selection:bg-primary selection:text-white">
            {/* Immersive Hero Header */}
            <section className="relative h-[40vh] min-h-[400px] w-full overflow-hidden bg-charcoal md:h-[50vh]">
                {/* Cover Image Background */}
                {club.coverImage ? (
                    <Image
                        src={club.coverImage}
                        alt=""
                        fill
                        className="object-cover opacity-60 scale-105 transition-transform duration-[20s] hover:scale-100"
                        sizes="100vw"
                        priority
                    />
                ) : (
                    <div className="absolute inset-0 bg-grid-white opacity-10" />
                )}

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/20 to-transparent" />

                <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-12">
                    <Link
                        href="/clubs"
                        className="mb-8 group inline-flex items-center gap-2 text-sm font-black uppercase tracking-widest text-white/60 transition-colors hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        BACK TO ALL CLUBS
                    </Link>

                    <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-end sm:justify-between">
                        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-end">
                            {/* Logo */}
                            {club.logo && (
                                <div className="relative h-48 w-48 overflow-hidden rounded-[2.5rem] bg-white shadow-2xl ring-8 ring-charcoal/20">
                                    <Image
                                        src={club.logo}
                                        alt={club.name}
                                        fill
                                        className="object-cover transition-transform duration-500 hover:scale-110"
                                        sizes="(max-width: 768px) 192px, 192px"
                                    />
                                </div>
                            )}

                            <div className="text-center sm:text-left">
                                <div className="mb-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                                    {club.verified && (
                                        <span className="flex items-center gap-1.5 rounded-full bg-blue-500 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow-lg shadow-blue-500/20">
                                            <ShieldCheck className="h-3 w-3" />
                                            VERIFIED CLUB
                                        </span>
                                    )}
                                    <span className="rounded-full bg-white/20 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white backdrop-blur-md">
                                        {club.primarySport}
                                    </span>
                                </div>
                                <h1 className="text-5xl font-black tracking-tighter text-white sm:text-7xl lg:text-8xl">{club.name}</h1>
                                {club.tagline && (
                                    <p className="mt-4 font-handwriting text-3xl text-white/80 md:text-4xl">{club.tagline}</p>
                                )}
                            </div>
                        </div>

                        {/* Quick Join CTA */}
                        {club.joinUrl && (
                            <div className="hidden lg:block">
                                <a
                                    href={club.joinUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-3 rounded-full bg-primary px-10 py-5 text-lg font-black text-white shadow-2xl shadow-primary/40 transition-all hover:bg-white hover:text-charcoal active:scale-95"
                                >
                                    JOIN COMMUNITY
                                    <ExternalLink className="h-5 w-5" />
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Core Details Navigation (Pseudo) */}
            <div className="sticky top-0 z-40 border-b border-charcoal/5 bg-white/80 backdrop-blur-xl">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="flex h-16 items-center gap-8 text-sm font-black uppercase tracking-widest text-charcoal/40">
                        <span className="text-charcoal border-b-2 border-primary h-full flex items-center">Overview</span>
                        <span className="hover:text-charcoal transition-colors cursor-pointer h-full flex items-center">Events</span>
                        <span className="hover:text-charcoal transition-colors cursor-pointer h-full flex items-center">Members</span>
                    </div>
                </div>
            </div>

            {/* Content Sidebar Layout */}
            <section className="px-6 py-16 md:py-24">
                <div className="mx-auto max-w-7xl">
                    <div className="grid gap-16 lg:grid-cols-3">
                        {/* Main Content Area */}
                        <div className="lg:col-span-2 space-y-12">
                            {/* Mission / Description */}
                            <div className="group rounded-[3rem] border border-charcoal/5 bg-white p-10 shadow-2xl shadow-charcoal/5 md:p-16 transition-all hover:border-primary/20">
                                <div className="mb-10 flex items-center gap-4">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                        <Info className="h-6 w-6" />
                                    </div>
                                    <h2 className="text-2xl font-black uppercase tracking-tighter text-charcoal">About the Experience</h2>
                                </div>
                                <p className="whitespace-pre-wrap text-xl font-medium leading-relaxed text-charcoal/70 transition-colors group-hover:text-charcoal">
                                    {club.description}
                                </p>
                            </div>

                            {/* Location Section */}
                            {(club.city || club.location) && (
                                <div className="rounded-[3rem] border border-charcoal/5 bg-white p-10 shadow-2xl shadow-charcoal/5 md:p-16">
                                    <div className="mb-10 flex items-center gap-4">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                            <MapPin className="h-6 w-6" />
                                        </div>
                                        <h2 className="text-2xl font-black uppercase tracking-tighter text-charcoal">Home Base</h2>
                                    </div>
                                    <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-3xl font-black text-charcoal italic">{club.city || club.location}</p>
                                            <p className="mt-2 text-lg font-medium text-charcoal/30">{club.state}, {club.country}</p>
                                        </div>
                                        <div className="h-32 w-64 rounded-2xl bg-light-grey/50 border border-charcoal/5 flex items-center justify-center italic text-charcoal/20 font-bold">
                                            <MapPin className="h-8 w-8 mr-2" />
                                            Map Preview
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-8">
                            {/* Contact Card */}
                            <div className="overflow-hidden rounded-[2.5rem] border border-charcoal/5 bg-white shadow-2xl shadow-charcoal/5">
                                <div className="bg-charcoal px-8 py-6">
                                    <h2 className="text-lg font-black uppercase tracking-widest text-primary italic">DIRECT CONNECT</h2>
                                </div>
                                <div className="p-8 space-y-4">
                                    {club.email && (
                                        <a href={`mailto:${club.email}`} className="flex items-center gap-4 p-4 rounded-2xl bg-warm-beige/30 transition-all hover:bg-primary/10 group">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm text-charcoal group-hover:bg-primary group-hover:text-white transition-all">
                                                <Mail className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-charcoal/30 uppercase tracking-widest">Email Address</p>
                                                <p className="font-bold text-charcoal line-clamp-1">{club.email}</p>
                                            </div>
                                        </a>
                                    )}
                                    {club.phone && (
                                        <a href={`tel:${club.phone}`} className="flex items-center gap-4 p-4 rounded-2xl bg-warm-beige/30 transition-all hover:bg-primary/10 group">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm text-charcoal group-hover:bg-primary group-hover:text-white transition-all">
                                                <Phone className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-charcoal/30 uppercase tracking-widest">Phone Contact</p>
                                                <p className="font-bold text-charcoal">{club.phone}</p>
                                            </div>
                                        </a>
                                    )}
                                    {club.website && (
                                        <a href={club.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 rounded-2xl bg-warm-beige/30 transition-all hover:bg-primary/10 group">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm text-charcoal group-hover:bg-primary group-hover:text-white transition-all">
                                                <Globe className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-charcoal/30 uppercase tracking-widest">Official Site</p>
                                                <p className="font-bold text-primary underline">Visit Website</p>
                                            </div>
                                        </a>
                                    )}
                                </div>
                            </div>

                            {/* Social Presence Card */}
                            {socialLinks.length > 0 && (
                                <div className="rounded-[2.5rem] border border-charcoal/5 bg-white p-8 shadow-2xl shadow-charcoal/5">
                                    <h2 className="mb-6 text-sm font-black uppercase tracking-widest text-charcoal/30 italic">CULTURE & UPDATES</h2>
                                    <div className="grid grid-cols-3 gap-4">
                                        {socialLinks.map(({ id, icon: Icon, label, url }) => url && (
                                            <a
                                                key={id}
                                                href={url.startsWith('http') ? url : `https://instagram.com/${url.replace('@', '')}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex flex-col items-center gap-2 p-4 rounded-3xl bg-light-grey/50 transition-all hover:bg-primary/10 group"
                                                title={label}
                                            >
                                                <Icon className="h-6 w-6 text-charcoal group-hover:text-primary transition-all" />
                                                <span className="text-[10px] font-bold text-charcoal/30">{id.toUpperCase()}</span>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Community Stats (Demo) */}
                            <div className="rounded-[2.5rem] border border-charcoal/5 bg-warm-beige/20 p-8">
                                <h2 className="mb-6 text-sm font-black uppercase tracking-widest text-charcoal/30 italic">COMMUNITY VIBE</h2>
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <Users className="h-5 w-5 text-primary" />
                                        <p className="font-bold text-charcoal/80">Active Collective</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <Trophy className="h-5 w-5 text-primary" />
                                        <p className="font-bold text-charcoal/80">Premium Events</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Report info footer */}
                    <div className="mt-20 flex flex-col items-center justify-center border-t border-charcoal/5 pt-12">
                        <p className="text-center text-sm font-medium text-charcoal/30">
                            Something not right? Help us keep the directory accurate.
                        </p>
                        <a href="mailto:admin@athletecult.com?subject=Reporting incorrect info for club: {club.name}" className="mt-4 flex items-center gap-2 text-sm font-heavy uppercase tracking-widest text-charcoal hover:text-primary transition-colors">
                            <MessageSquare className="h-4 w-4" />
                            REPORT INCORRECT INFORMATION
                        </a>
                    </div>
                </div>
            </section>

            {/* Sticky Mobile Join Button */}
            {club.joinUrl && (
                <div className="fixed bottom-8 left-6 right-6 z-50 lg:hidden">
                    <a
                        href={club.joinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-center gap-3 rounded-full bg-primary py-5 text-lg font-black text-white shadow-2xl shadow-primary/40 transition-transform active:scale-95"
                    >
                        JOIN COMMUNITY
                        <ExternalLink className="h-5 w-5" />
                    </a>
                </div>
            )}
        </div>
    );
}
