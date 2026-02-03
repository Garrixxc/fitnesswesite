import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Building2, Plus, MapPin, Globe } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { DeleteButton } from '@/components/admin/DeleteButton';

export default async function AdminClubsPage() {
    const clubs = await prisma.club.findMany({
        orderBy: { createdAt: 'desc' },
    });

    return (
        <>
            <AdminHeader
                title="Clubs Management"
                description="Manage running and fitness clubs"
            />

            <div className="space-y-6 p-8">
                {/* Header Actions */}
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-text-muted">
                            {clubs.length} {clubs.length === 1 ? 'club' : 'clubs'} total
                        </p>
                    </div>
                    <Link
                        href="/admin/clubs/new"
                        className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-2.5 font-semibold text-white transition-all hover:shadow-lg hover:shadow-blue-500/20"
                    >
                        <Plus className="h-5 w-5" />
                        New Club
                    </Link>
                </div>

                {/* Clubs Grid */}
                {clubs.length === 0 ? (
                    <div className="card-glass flex min-h-[400px] flex-col items-center justify-center p-12 text-center">
                        <Building2 className="h-16 w-16 text-text-muted" />
                        <h3 className="mt-4 font-heading text-xl font-semibold text-white">No clubs yet</h3>
                        <p className="mt-2 text-text-muted">Get started by adding your first club</p>
                        <Link
                            href="/admin/clubs/new"
                            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-500 px-6 py-3 font-semibold text-white transition-all hover:bg-blue-600"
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
                                className="card-glass p-6 transition-all hover:bg-white/[0.03]"
                            >
                                {/* Logo */}
                                <div className="mb-4 flex justify-center">
                                    {club.logo ? (
                                        <img
                                            src={club.logo}
                                            alt={club.name}
                                            className="h-20 w-20 rounded-xl border-2 border-blue-500/30 object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-20 w-20 items-center justify-center rounded-xl border-2 border-card-border bg-card-bg">
                                            <Building2 className="h-10 w-10 text-text-muted" />
                                        </div>
                                    )}
                                </div>

                                {/* Name */}
                                <h3 className="font-heading text-xl font-semibold text-white text-center">
                                    {club.name}
                                </h3>

                                {/* Description */}
                                {club.description && (
                                    <p className="mt-2 line-clamp-3 text-sm text-text-muted">
                                        {club.description}
                                    </p>
                                )}

                                {/* Info */}
                                <div className="mt-4 space-y-2 text-sm text-text-muted">
                                    {club.location && (
                                        <div className="flex items-center gap-2">
                                            <MapPin className="h-4 w-4" />
                                            {club.location}
                                        </div>
                                    )}
                                    {club.website && (
                                        <div className="flex items-center gap-2">
                                            <Globe className="h-4 w-4" />
                                            <a
                                                href={club.website}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="hover:text-white transition-colors"
                                            >
                                                Website
                                            </a>
                                        </div>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="mt-4 flex gap-2">
                                    <Link
                                        href={`/admin/clubs/${club.id}/edit`}
                                        className="flex-1 rounded-xl border border-card-border bg-card-bg px-3 py-2 text-center text-sm font-semibold text-white transition-all hover:bg-card-border"
                                    >
                                        Edit
                                    </Link>
                                    <DeleteButton
                                        id={club.id}
                                        endpoint="/api/admin/clubs"
                                        itemName={club.name}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
