import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Building2, MapPin, Globe, Mail, Phone, Instagram, Facebook, Twitter } from 'lucide-react';

export default async function ClubsPage() {
    const clubs = await prisma.club.findMany({
        orderBy: { createdAt: 'desc' },
    });

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
            {/* Hero Section */}
            <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-orange-500/10 via-transparent to-red-500/10 px-6 py-20">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(251,146,60,0.1),transparent_50%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(239,68,68,0.1),transparent_50%)]" />

                <div className="relative mx-auto max-w-7xl">
                    <div className="text-center">
                        <h1 className="text-5xl font-bold text-white sm:text-6xl lg:text-7xl">
                            Clubs & Communities
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-xl text-gray-300">
                            Find your squad. Join local running, cycling, and fitness clubs.
                        </p>
                    </div>
                </div>
            </section>

            {/* Clubs Grid */}
            <section className="px-6 py-16">
                <div className="mx-auto max-w-7xl">
                    {clubs.length === 0 ? (
                        <div className="rounded-xl border border-white/10 bg-white/5 p-12 text-center backdrop-blur-sm">
                            <Building2 className="mx-auto h-16 w-16 text-gray-400" />
                            <h3 className="mt-4 text-2xl font-semibold text-white">No clubs yet</h3>
                            <p className="mt-2 text-gray-400">Check back soon for local fitness clubs!</p>
                        </div>
                    ) : (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                            {clubs.map((club) => (
                                <Link
                                    key={club.id}
                                    href={`/clubs/${club.slug || club.id}`}
                                    className="group rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-all hover:scale-105 hover:border-orange-500/50 hover:bg-white/10"
                                >
                                    {/* Logo */}
                                    {club.logo && (
                                        <div className="mb-4 flex justify-center">
                                            <img
                                                src={club.logo}
                                                alt={club.name}
                                                className="h-24 w-24 rounded-lg object-cover ring-2 ring-white/10 transition-all group-hover:ring-orange-500/50"
                                            />
                                        </div>
                                    )}

                                    {/* Name */}
                                    <h3 className="text-2xl font-bold text-white group-hover:text-orange-400">
                                        {club.name}
                                    </h3>

                                    {/* Description */}
                                    {club.description && (
                                        <p className="mt-3 line-clamp-3 text-gray-400">
                                            {club.description}
                                        </p>
                                    )}

                                    {/* Info */}
                                    <div className="mt-4 space-y-2">
                                        {club.location && (
                                            <div className="flex items-center gap-2 text-sm text-gray-400">
                                                <MapPin className="h-4 w-4 text-orange-400" />
                                                {club.location}
                                            </div>
                                        )}

                                        {/* Social Icons */}
                                        <div className="flex gap-3 pt-2">
                                            {club.website && (
                                                <div className="rounded-lg bg-white/5 p-2 text-gray-400 transition-colors hover:bg-orange-500/20 hover:text-orange-400">
                                                    <Globe className="h-4 w-4" />
                                                </div>
                                            )}
                                            {club.instagram && (
                                                <div className="rounded-lg bg-white/5 p-2 text-gray-400 transition-colors hover:bg-orange-500/20 hover:text-orange-400">
                                                    <Instagram className="h-4 w-4" />
                                                </div>
                                            )}
                                            {club.facebook && (
                                                <div className="rounded-lg bg-white/5 p-2 text-gray-400 transition-colors hover:bg-orange-500/20 hover:text-orange-400">
                                                    <Facebook className="h-4 w-4" />
                                                </div>
                                            )}
                                            {club.twitter && (
                                                <div className="rounded-lg bg-white/5 p-2 text-gray-400 transition-colors hover:bg-orange-500/20 hover:text-orange-400">
                                                    <Twitter className="h-4 w-4" />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* View Details Arrow */}
                                    <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-orange-400 opacity-0 transition-opacity group-hover:opacity-100">
                                        View Details
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
