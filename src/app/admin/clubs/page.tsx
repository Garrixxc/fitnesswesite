import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Building2, Plus, Pencil, Trash2, MapPin, Globe, Mail, Phone } from 'lucide-react';
import { DeleteClubButton } from './DeleteClubButton';

export default async function AdminClubsPage() {
    const clubs = await prisma.club.findMany({
        orderBy: { createdAt: 'desc' },
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Clubs Management</h1>
                    <p className="mt-2 text-gray-400">Manage running and fitness clubs</p>
                </div>
                <Link
                    href="/admin/clubs/new"
                    className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2 font-semibold text-white hover:from-orange-600 hover:to-red-600"
                >
                    <Plus className="h-5 w-5" />
                    New Club
                </Link>
            </div>

            {/* Clubs Grid */}
            {clubs.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-white/5 p-12 text-center backdrop-blur-sm">
                    <Building2 className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-4 text-lg font-semibold text-white">No clubs yet</h3>
                    <p className="mt-2 text-gray-400">Get started by adding your first club</p>
                    <Link
                        href="/admin/clubs/new"
                        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white hover:bg-orange-600"
                    >
                        <Plus className="h-5 w-5" />
                        Add Club
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {clubs.map((club) => (
                        <div
                            key={club.id}
                            className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-colors hover:bg-white/10"
                        >
                            {/* Logo */}
                            {club.logo && (
                                <div className="mb-4 flex justify-center">
                                    <img
                                        src={club.logo}
                                        alt={club.name}
                                        className="h-20 w-20 rounded-lg object-cover"
                                    />
                                </div>
                            )}

                            {/* Name */}
                            <h3 className="text-xl font-semibold text-white">{club.name}</h3>

                            {/* Description */}
                            {club.description && (
                                <p className="mt-2 line-clamp-3 text-sm text-gray-400">{club.description}</p>
                            )}

                            {/* Info */}
                            <div className="mt-4 space-y-2 text-sm text-gray-400">
                                {club.location && (
                                    <div className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4" />
                                        {club.location}
                                    </div>
                                )}
                                {club.website && (
                                    <div className="flex items-center gap-2">
                                        <Globe className="h-4 w-4" />
                                        <a href={club.website} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                                            Website
                                        </a>
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="mt-4 flex gap-2">
                                <Link
                                    href={`/admin/clubs/${club.id}/edit`}
                                    className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-center text-sm font-semibold text-white transition-colors hover:bg-white/10"
                                >
                                    Edit
                                </Link>
                                <DeleteClubButton clubId={club.id} clubName={club.name} />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
