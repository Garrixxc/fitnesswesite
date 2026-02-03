import { prisma } from '@/lib/prisma';
import Image from 'next/image';
import Link from 'next/link';
import { Award, Mail, Phone, Instagram, Facebook, Twitter, Linkedin } from 'lucide-react';

export const revalidate = 60;

export default async function ExpertsPage() {
    const experts = await prisma.expert.findMany({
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
                            Meet Our <span className="text-gradient-brand">Experts</span>
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-xl text-text-muted">
                            Connect with certified coaches, nutritionists, and sports professionals who can help you achieve your fitness goals.
                        </p>
                    </div>
                </div>
            </section>

            {/* Experts Grid */}
            <section className="px-6 py-16">
                <div className="mx-auto max-w-7xl">
                    {experts.length === 0 ? (
                        <div className="card-glass p-12 text-center">
                            <Award className="mx-auto h-16 w-16 text-text-muted" />
                            <h3 className="mt-4 font-heading text-2xl font-semibold text-white">No experts yet</h3>
                            <p className="mt-2 text-text-muted">Check back soon for fitness professionals!</p>
                        </div>
                    ) : (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                            {experts.map((expert) => (
                                <div
                                    key={expert.id}
                                    className="group card-glass overflow-hidden transition-all hover:scale-[1.02] hover:shadow-card-hover"
                                >
                                    {/* Expert Image */}
                                    {expert.image && (
                                        <div className="relative aspect-square overflow-hidden">
                                            <Image
                                                src={expert.image}
                                                alt={expert.name}
                                                fill
                                                className="object-cover transition-transform duration-300 group-hover:scale-110"
                                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-brand-surface via-transparent to-transparent opacity-60" />
                                        </div>
                                    )}

                                    <div className="p-6">
                                        {/* Name & Title */}
                                        <h3 className="font-heading text-2xl font-bold text-white group-hover:text-primary-300">
                                            {expert.name}
                                        </h3>
                                        <p className="mt-1 text-sm font-medium text-accent">{expert.title}</p>

                                        {/* Experience */}
                                        {expert.experience && (
                                            <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-1 text-sm font-medium text-primary-300">
                                                <Award className="h-4 w-4" />
                                                {expert.experience} experience
                                            </div>
                                        )}

                                        {/* Bio */}
                                        {expert.bio && (
                                            <p className="mt-4 line-clamp-3 text-sm text-text-muted">
                                                {expert.bio}
                                            </p>
                                        )}

                                        {/* Specialties */}
                                        {expert.specialties && expert.specialties.length > 0 && (
                                            <div className="mt-4 flex flex-wrap gap-2">
                                                {expert.specialties.slice(0, 3).map((specialty, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs font-medium text-white"
                                                    >
                                                        {specialty}
                                                    </span>
                                                ))}
                                                {expert.specialties.length > 3 && (
                                                    <span className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs font-medium text-text-muted">
                                                        +{expert.specialties.length - 3} more
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        {/* Contact & Social */}
                                        <div className="mt-6 space-y-3 border-t border-white/10 pt-4">
                                            {/* Email & Phone */}
                                            <div className="space-y-2">
                                                {expert.email && (
                                                    <a
                                                        href={`mailto:${expert.email}`}
                                                        className="flex items-center gap-2 text-sm text-text-muted transition-colors hover:text-primary-300"
                                                    >
                                                        <Mail className="h-4 w-4" />
                                                        {expert.email}
                                                    </a>
                                                )}
                                                {expert.phone && (
                                                    <a
                                                        href={`tel:${expert.phone}`}
                                                        className="flex items-center gap-2 text-sm text-text-muted transition-colors hover:text-primary-300"
                                                    >
                                                        <Phone className="h-4 w-4" />
                                                        {expert.phone}
                                                    </a>
                                                )}
                                            </div>

                                            {/* Social Links */}
                                            <div className="flex gap-2">
                                                {expert.instagram && (
                                                    <a
                                                        href={expert.instagram}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="rounded-lg bg-white/5 p-2 text-text-muted transition-colors hover:bg-primary/20 hover:text-primary-300"
                                                    >
                                                        <Instagram className="h-4 w-4" />
                                                    </a>
                                                )}
                                                {expert.facebook && (
                                                    <a
                                                        href={expert.facebook}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="rounded-lg bg-white/5 p-2 text-text-muted transition-colors hover:bg-primary/20 hover:text-primary-300"
                                                    >
                                                        <Facebook className="h-4 w-4" />
                                                    </a>
                                                )}
                                                {expert.twitter && (
                                                    <a
                                                        href={expert.twitter}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="rounded-lg bg-white/5 p-2 text-text-muted transition-colors hover:bg-primary/20 hover:text-primary-300"
                                                    >
                                                        <Twitter className="h-4 w-4" />
                                                    </a>
                                                )}
                                                {expert.linkedin && (
                                                    <a
                                                        href={expert.linkedin}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="rounded-lg bg-white/5 p-2 text-text-muted transition-colors hover:bg-primary/20 hover:text-primary-300"
                                                    >
                                                        <Linkedin className="h-4 w-4" />
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* CTA Section */}
            <section className="border-t border-white/10 px-6 py-16">
                <div className="mx-auto max-w-4xl text-center">
                    <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
                        Are You a Fitness Professional?
                    </h2>
                    <p className="mt-4 text-lg text-text-muted">
                        Join our network of experts and help athletes achieve their goals.
                    </p>
                    <Link href="/admin/experts/new" className="btn-primary mt-8 inline-block">
                        Apply to Join
                    </Link>
                </div>
            </section>
        </div>
    );
}
