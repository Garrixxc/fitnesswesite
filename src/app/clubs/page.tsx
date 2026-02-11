import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import Image from 'next/image';
import Link from 'next/link';
import { Building2, MapPin, Globe, Mail, Phone, Instagram, Facebook, Twitter, Users, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
    title: "Athletics Clubs & Communities",
    description: "Find your squad. Discover local running, cycling, and fitness communities across India. Join a group that matches your pace and passion.",
    alternates: {
        canonical: '/clubs',
    },
};

export const revalidate = 60;

export default async function ClubsPage() {
    const clubs = await prisma.club.findMany({
        orderBy: { createdAt: 'desc' },
    });

    return (
        <div className="min-h-screen bg-warm-beige/30 text-charcoal">
            {/* Hero Section */}
            <section className="relative overflow-hidden border-b border-charcoal/10 bg-white pb-16 pt-12 md:pb-24 md:pt-20">
                <div className="absolute inset-0 -z-10 bg-grid-light opacity-60" />
                <div className="relative mx-auto max-w-7xl px-6">
                    <div className="text-center">
                        <h1 className="text-5xl font-bold tracking-tight text-charcoal sm:text-7xl lg:text-8xl">
                            Clubs & <span className="font-handwriting text-primary">Communities</span>
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-xl text-charcoal/60">
                            Find your squad. Join local running, cycling, and fitness clubs across India.
                        </p>
                    </div>
                </div>
            </section>

            {/* Clubs Grid */}
            <section className="px-6 py-16 md:py-24">
                <div className="mx-auto max-w-7xl">
                    {clubs.length === 0 ? (
                        <div className="rounded-[2.5rem] border border-charcoal/10 bg-white p-16 text-center shadow-2xl shadow-charcoal/5">
                            <Building2 className="mx-auto h-16 w-16 text-charcoal/20" />
                            <h3 className="mt-6 text-2xl font-bold text-charcoal">No clubs yet</h3>
                            <p className="mt-2 text-charcoal/50">Check back soon for local fitness clubs!</p>
                        </div>
                    ) : (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                            {clubs.map((club) => (
                                <Link
                                    key={club.id}
                                    href={`/clubs/${club.slug || club.id}`}
                                    className="group flex flex-col overflow-hidden rounded-[2.5rem] border border-charcoal/10 bg-white shadow-2xl shadow-charcoal/5 transition-all hover:shadow-charcoal/10 hover:-translate-y-1"
                                >
                                    {/* Club Logo/Image */}
                                    {club.logo && (
                                        <div className="relative aspect-[16/9] overflow-hidden bg-warm-beige/20">
                                            <Image
                                                src={club.logo}
                                                alt={club.name}
                                                fill
                                                className="object-cover transition-transform duration-500 group-hover:scale-110"
                                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

                                            {/* Location Badge */}
                                            {club.location && (
                                                <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-xl bg-charcoal/80 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                                                    <MapPin className="h-3.5 w-3.5 text-primary" />
                                                    {club.location}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <div className="flex flex-1 flex-col p-8">
                                        {/* Club Name */}
                                        <h3 className="text-2xl font-bold text-charcoal transition-colors group-hover:text-primary">
                                            {club.name}
                                        </h3>

                                        {/* Description */}
                                        {club.description && (
                                            <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-charcoal/60">
                                                {club.description}
                                            </p>
                                        )}

                                        <div className="mt-auto pt-8">
                                            {/* Contact Info */}
                                            <div className="space-y-3 border-t border-charcoal/5 pt-6">
                                                {club.email && (
                                                    <div className="flex items-center gap-3 text-sm font-medium text-charcoal/60">
                                                        <Mail className="h-4 w-4 text-primary/40" />
                                                        {club.email}
                                                    </div>
                                                )}
                                                {club.phone && (
                                                    <div className="flex items-center gap-3 text-sm font-medium text-charcoal/60">
                                                        <Phone className="h-4 w-4 text-primary/40" />
                                                        {club.phone}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Social Links */}
                                            <div className="mt-6 flex gap-3">
                                                {club.website && (
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warm-beige/50 text-charcoal transition-colors group-hover:bg-primary group-hover:text-white">
                                                        <Globe className="h-4 w-4" />
                                                    </div>
                                                )}
                                                {club.instagram && (
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warm-beige/50 text-charcoal transition-colors group-hover:bg-primary group-hover:text-white">
                                                        <Instagram className="h-4 w-4" />
                                                    </div>
                                                )}
                                                {club.facebook && (
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warm-beige/50 text-charcoal transition-colors group-hover:bg-primary group-hover:text-white">
                                                        <Facebook className="h-4 w-4" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* View Details Arrow */}
                                            <div className="mt-6 flex items-center gap-2 text-sm font-bold text-primary opacity-0 transition-opacity group-hover:opacity-100">
                                                View Community
                                                <ArrowRight className="h-4 w-4" />
                                            </div>
                                        </div>
                                    </div>
                                </Link>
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
                            <Building2 className="h-10 w-10 text-primary" />
                        </div>
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight text-white md:text-5xl">
                        Want to List Your Club?
                    </h2>
                    <p className="mx-auto mt-6 max-w-xl text-lg text-white/60">
                        Grow your community by joining India's premier fitness platform and reach miles together.
                    </p>
                    <Link href="/contact?type=club" className="mt-12 inline-flex items-center gap-3 rounded-full bg-white px-10 py-5 font-bold text-charcoal transition-all hover:bg-warm-beige active:scale-95">
                        Add Your Club
                    </Link>
                </div>
            </section>
        </div>
    );
}
