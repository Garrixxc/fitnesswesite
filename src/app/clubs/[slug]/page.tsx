import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { MapPin, Globe, Mail, Phone, Instagram, Facebook, Twitter, ArrowLeft } from 'lucide-react';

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
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
            {/* Header */}
            <section className="border-b border-white/10 bg-gradient-to-br from-orange-500/10 via-transparent to-red-500/10 px-6 py-12">
                <div className="mx-auto max-w-5xl">
                    <Link
                        href="/clubs"
                        className="inline-flex items-center gap-2 text-gray-400 transition-colors hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Clubs
                    </Link>

                    <div className="mt-8 flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                        {/* Logo */}
                        {club.logo && (
                            <img
                                src={club.logo}
                                alt={club.name}
                                className="h-32 w-32 rounded-xl object-cover ring-4 ring-white/10"
                            />
                        )}

                        {/* Info */}
                        <div className="flex-1 text-center sm:text-left">
                            <h1 className="text-4xl font-bold text-white sm:text-5xl">{club.name}</h1>
                            {club.location && (
                                <div className="mt-3 flex items-center justify-center gap-2 text-gray-400 sm:justify-start">
                                    <MapPin className="h-5 w-5 text-orange-400" />
                                    <span className="text-lg">{club.location}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Content */}
            <section className="px-6 py-16">
                <div className="mx-auto max-w-5xl space-y-8">
                    {/* Description */}
                    <div className="rounded-xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
                        <h2 className="text-2xl font-bold text-white">About</h2>
                        <p className="mt-4 whitespace-pre-wrap text-lg leading-relaxed text-gray-300">
                            {club.description}
                        </p>
                    </div>

                    {/* Contact & Social */}
                    <div className="grid gap-8 sm:grid-cols-2">
                        {/* Contact Info */}
                        {(club.email || club.phone || club.website) && (
                            <div className="rounded-xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
                                <h2 className="text-2xl font-bold text-white">Contact</h2>
                                <div className="mt-4 space-y-3">
                                    {club.email && (
                                        <a
                                            href={`mailto:${club.email}`}
                                            className="flex items-center gap-3 text-gray-300 transition-colors hover:text-orange-400"
                                        >
                                            <Mail className="h-5 w-5 text-orange-400" />
                                            {club.email}
                                        </a>
                                    )}
                                    {club.phone && (
                                        <a
                                            href={`tel:${club.phone}`}
                                            className="flex items-center gap-3 text-gray-300 transition-colors hover:text-orange-400"
                                        >
                                            <Phone className="h-5 w-5 text-orange-400" />
                                            {club.phone}
                                        </a>
                                    )}
                                    {club.website && (
                                        <a
                                            href={club.website}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-3 text-gray-300 transition-colors hover:text-orange-400"
                                        >
                                            <Globe className="h-5 w-5 text-orange-400" />
                                            Visit Website
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Social Media */}
                        {(club.instagram || club.facebook || club.twitter) && (
                            <div className="rounded-xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
                                <h2 className="text-2xl font-bold text-white">Social Media</h2>
                                <div className="mt-4 space-y-3">
                                    {club.instagram && (
                                        <a
                                            href={club.instagram.startsWith('http') ? club.instagram : `https://instagram.com/${club.instagram.replace('@', '')}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-3 text-gray-300 transition-colors hover:text-orange-400"
                                        >
                                            <Instagram className="h-5 w-5 text-orange-400" />
                                            Instagram
                                        </a>
                                    )}
                                    {club.facebook && (
                                        <a
                                            href={club.facebook.startsWith('http') ? club.facebook : `https://facebook.com/${club.facebook}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-3 text-gray-300 transition-colors hover:text-orange-400"
                                        >
                                            <Facebook className="h-5 w-5 text-orange-400" />
                                            Facebook
                                        </a>
                                    )}
                                    {club.twitter && (
                                        <a
                                            href={club.twitter.startsWith('http') ? club.twitter : `https://twitter.com/${club.twitter.replace('@', '')}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-3 text-gray-300 transition-colors hover:text-orange-400"
                                        >
                                            <Twitter className="h-5 w-5 text-orange-400" />
                                            Twitter
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Join CTA */}
                    <div className="rounded-xl border border-orange-500/20 bg-gradient-to-r from-orange-500/10 to-red-500/10 p-8 text-center backdrop-blur-sm">
                        <h2 className="text-2xl font-bold text-white">Interested in Joining?</h2>
                        <p className="mt-2 text-gray-300">
                            Reach out to {club.name} using the contact information above!
                        </p>
                        {club.website && (
                            <a
                                href={club.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-8 py-3 font-semibold text-white transition-all hover:from-orange-600 hover:to-red-600 hover:shadow-lg hover:shadow-orange-500/50"
                            >
                                Visit Website
                                <Globe className="h-5 w-5" />
                            </a>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}
