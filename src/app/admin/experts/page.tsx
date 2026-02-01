import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Users, Plus, Pencil, Trash2, Mail, Phone, Linkedin } from 'lucide-react';
import { DeleteExpertButton } from './DeleteExpertButton';

export default async function AdminExpertsPage() {
    const experts = await prisma.expert.findMany({
        orderBy: { createdAt: 'desc' },
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Experts Management</h1>
                    <p className="mt-2 text-gray-400">Manage fitness experts and coaches</p>
                </div>
                <Link
                    href="/admin/experts/new"
                    className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 px-4 py-2 font-semibold text-white hover:from-purple-600 hover:to-pink-600"
                >
                    <Plus className="h-5 w-5" />
                    New Expert
                </Link>
            </div>

            {/* Experts Grid */}
            {experts.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-white/5 p-12 text-center backdrop-blur-sm">
                    <Users className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-4 text-lg font-semibold text-white">No experts yet</h3>
                    <p className="mt-2 text-gray-400">Get started by adding your first expert</p>
                    <Link
                        href="/admin/experts/new"
                        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-purple-500 px-4 py-2 font-semibold text-white hover:bg-purple-600"
                    >
                        <Plus className="h-5 w-5" />
                        Add Expert
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {experts.map((expert) => (
                        <div
                            key={expert.id}
                            className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-colors hover:bg-white/10"
                        >
                            {/* Photo */}
                            {expert.image && (
                                <div className="mb-4 flex justify-center">
                                    <img
                                        src={expert.image}
                                        alt={expert.name}
                                        className="h-24 w-24 rounded-full object-cover"
                                    />
                                </div>
                            )}

                            {/* Name & Title */}
                            <h3 className="text-xl font-semibold text-white">{expert.name}</h3>
                            <p className="mt-1 text-sm font-medium text-purple-400">{expert.title}</p>

                            {/* Bio */}
                            {expert.bio && (
                                <p className="mt-3 line-clamp-3 text-sm text-gray-400">{expert.bio}</p>
                            )}

                            {/* Specialties */}
                            {expert.specialties.length > 0 && (
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {expert.specialties.slice(0, 3).map((specialty, idx) => (
                                        <span
                                            key={idx}
                                            className="rounded-full bg-purple-500/20 px-2 py-1 text-xs text-purple-300"
                                        >
                                            {specialty}
                                        </span>
                                    ))}
                                </div>
                            )}

                            {/* Actions */}
                            <div className="mt-4 flex gap-2">
                                <Link
                                    href={`/admin/experts/${expert.id}/edit`}
                                    className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-center text-sm font-semibold text-white transition-colors hover:bg-white/10"
                                >
                                    Edit
                                </Link>
                                <DeleteExpertButton expertId={expert.id} expertName={expert.name} />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
