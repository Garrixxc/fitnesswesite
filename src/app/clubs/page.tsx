import { prisma } from '@/lib/prisma';
import Image from 'next/image';
import Link from 'next/link';
import { Building2, MapPin, Globe, Mail, Phone, Instagram, Facebook, Twitter, Users } from 'lucide-react';

export const revalidate = 60;

export default async function ClubsPage() {
    const clubs = await prisma.club.findMany({
        orderBy: { createdAt: 'desc' },
    });

    return (
        <div className="min-h-screen bg-brand-background">
            {/* Hero Section */}
            <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-primary/10 via-transparent to-accent/5 px-6 py-20">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(15,118,110,0.15),transparent_50%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(249,115,22,0.1),transparent_50%)]" />

                <div className="relative mx-auto max-w-7xl">
                    <div className="text-center">
                        <h1 className="font-heading text-5xl font-bold text-white sm:text-6xl lg:text-7xl">
                            Clubs & <span className="text-gradient-brand">Communities</span>
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-xl text-text-muted">
                            Find your squad. Join local running, cycling, and fitness clubs across India.
                        </p>
                    </div>
                </div>
            </section>

            {/* Clubs Grid */}
            <section className="px-6 py-16">
                <div className="mx-auto max-w-7xl">
                    {clubs.length === 0 ? (
                        <div className="card-glass p-12 text-center">
                            <Building2 className="mx-auto h-16 w-16 text-text-muted" />
                            <h3 className="mt-4 font-heading text-2xl font-semibold text-white">No clubs yet</h3>
                            <p className="mt-2 text-text-muted">Check back soon for local fitness clubs!</p>
                        </div>
                    ) : (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                            {clubs.map((club) => (
                                <Link
                                    key={club.id}
                                    href={`/clubs/${club.slug || club.id}`}
                                    className="group card-glass overflow-hidden transition-all hover:scale-[1.02] hover:shadow-card-hover"
                                >
                                    {/* Club Logo/Image */}
                                    {club.logo && (
                                        <div className="relative aspect-[16/9] overflow-hidden bg-brand-surface">
                                            <Image
                                                src={club.logo}
                                                alt={club.name}
                                                fill
                                                className="object-cover transition-transform duration-300 group-hover:scale-110"
                                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-brand-surface via-transparent to-transparent opacity-60" />

                                            {/* Location Badge */}
                                            {club.location && (
                                                <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-lg border border-white/20 bg-black/60 px-3 py-1.5 text-sm font-medium text-white backdrop-blur-sm">
                                                    <MapPin className="h-4 w-4 text-primary-300" />
                                                    {club.location}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <div className="p-6">
                                        {/* Club Name */}
                                        <h3 className="font-heading text-2xl font-bold text-white group-hover:text-primary-300 transition-colors">
                                            {club.name}
                                        </h3>

                                        {/* Description */}
                                        {club.description && (
                                            <p className="mt-3 line-clamp-3 text-sm text-text-muted">
                                                {club.description}
                                            </p>
                                        )}

                                        {/* Contact Info */}
                                        <div className="mt-6 space-y-2 border-t border-white/10 pt-4">
                                            {club.email && (
                                                <div className="flex items-center gap-2 text-sm text-text-muted">
                                                    <Mail className="h-4 w-4 text-primary-300" />
                                                    {club.email}
                                                </div>
                                            )}
                                            {club.phone && (
                                                <div className="flex items-center gap-2 text-sm text-text-muted">
                                                    <Phone className="h-4 w-4 text-primary-300" />
                                                    {club.phone}
                                                </div>
                                            )}
                                        </div>

                                        {/* Social Links */}
                                        <div className="mt-4 flex gap-2">
                                            {club.website && (
                                                <div className="rounded-lg bg-white/5 p-2 text-text-muted transition-colors group-hover:bg-primary/20 group-hover:text-primary-300">
                                                    <Globe className="h-4 w-4" />
                                                </div>
                                            )}
                                            {club.instagram && (
                                                <div className="rounded-lg bg-white/5 p-2 text-text-muted transition-colors group-hover:bg-primary/20 group-hover:text-primary-300">
                                                    <Instagram className="h-4 w-4" />
                                                </div>
                                            )}
                                            {club.facebook && (
                                                <div className="rounded-lg bg-white/5 p-2 text-text-muted transition-colors group-hover:bg-primary/20 group-hover:text-primary-300">
                                                    <Facebook className="h-4 w-4" />
                                                </div>
                                            )}
                                            {club.twitter && (
                                                <div className="rounded-lg bg-white/5 p-2 text-text-muted transition-colors group-hover:bg-primary/20 group-hover:text-primary-300">
                                                    <Twitter className="h-4 w-4" />
                                                </div>
                                            )}
                                        </div>

                                        {/* View Details Arrow */}
                                        <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-primary-300 opacity-0 transition-opacity group-hover:opacity-100">
                                            View Details
                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* CTA Section */}
            <section className="border-t border-white/10 px-6 py-16">
                <div className="mx-auto max-w-4xl text-center">
                    <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
                        Want to List Your Club?
                    </h2>
                    <p className="mt-4 text-lg text-text-muted">
                        Grow your community by joining India's premier fitness platform.
                    </p>
                    <Link href="/admin/clubs/new" className="btn-primary mt-8 inline-block">
                        Add Your Club
                    </Link>
                </div>
            </section>
        </div>
    );
}
