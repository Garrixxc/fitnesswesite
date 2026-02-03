import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Users, Plus, Award } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { DeleteButton } from '@/components/admin/DeleteButton';

export default async function AdminExpertsPage() {
    const experts = await prisma.expert.findMany({
        orderBy: { createdAt: 'desc' },
    });

    return (
        <>
            <AdminHeader
                title="Experts Management"
                description="Manage fitness experts and coaches"
            />

            <div className="space-y-6 p-8">
                {/* Header Actions */}
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-text-muted">
                            {experts.length} {experts.length === 1 ? 'expert' : 'experts'} total
                        </p>
                    </div>
                    <Link
                        href="/admin/experts/new"
                        className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent to-accent/80 px-4 py-2.5 font-semibold text-white transition-all hover:shadow-lg hover:shadow-accent/20"
                    >
                        <Plus className="h-5 w-5" />
                        New Expert
                    </Link>
                </div>

                {/* Experts Grid */}
                {experts.length === 0 ? (
                    <div className="card-glass flex min-h-[400px] flex-col items-center justify-center p-12 text-center">
                        <Award className="h-16 w-16 text-text-muted" />
                        <h3 className="mt-4 font-heading text-xl font-semibold text-white">No experts yet</h3>
                        <p className="mt-2 text-text-muted">Get started by adding your first expert</p>
                        <Link
                            href="/admin/experts/new"
                            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 font-semibold text-white transition-all hover:bg-accent/90"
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
                                className="card-glass p-6 transition-all hover:bg-white/[0.03]"
                            >
                                {/* Photo */}
                                <div className="mb-4 flex justify-center">
                                    {expert.image ? (
                                        <img
                                            src={expert.image}
                                            alt={expert.name}
                                            className="h-24 w-24 rounded-full border-2 border-accent/30 object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-card-border bg-card-bg">
                                            <Award className="h-10 w-10 text-text-muted" />
                                        </div>
                                    )}
                                </div>

                                {/* Name & Title */}
                                <h3 className="font-heading text-xl font-semibold text-white text-center">
                                    {expert.name}
                                </h3>
                                <p className="mt-1 text-center text-sm font-medium text-accent">
                                    {expert.title}
                                </p>

                                {/* Bio */}
                                {expert.bio && (
                                    <p className="mt-3 line-clamp-3 text-sm text-text-muted">
                                        {expert.bio}
                                    </p>
                                )}

                                {/* Specialties */}
                                {expert.specialties.length > 0 && (
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {expert.specialties.slice(0, 3).map((specialty, idx) => (
                                            <span
                                                key={idx}
                                                className="rounded-full bg-accent/20 px-2 py-1 text-xs text-accent"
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
                                        className="flex-1 rounded-xl border border-card-border bg-card-bg px-3 py-2 text-center text-sm font-semibold text-white transition-all hover:bg-card-border"
                                    >
                                        Edit
                                    </Link>
                                    <DeleteButton
                                        id={expert.id}
                                        endpoint="/api/admin/experts"
                                        itemName={expert.name}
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
