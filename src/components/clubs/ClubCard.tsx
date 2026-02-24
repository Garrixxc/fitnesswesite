'use client';

import Image from 'next/image';
import Link from 'next/link';
import { MapPin, ShieldCheck, ArrowRight, Instagram, Globe, Facebook, Twitter, ExternalLink, Youtube } from 'lucide-react';
import { Sport, ClubType } from '@/generated/client';

interface ClubCardProps {
    club: any;
}

export function ClubCard({ club }: ClubCardProps) {
    return (
        <Link
            href={club.slug ? `/clubs/${club.slug}` : "#"}
            className="group relative flex flex-col overflow-hidden rounded-[2.5rem] border border-charcoal/10 bg-white shadow-2xl shadow-charcoal/5 transition-all hover:-translate-y-2 hover:border-primary/30 hover:shadow-primary/10"
        >
            {/* Visual Identity */}
            <div className="relative aspect-[16/10] overflow-hidden bg-warm-beige/20">
                {(club.coverImage || club.logo) ? (
                    <Image
                        src={club.coverImage || club.logo}
                        alt={club.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center bg-grid-light opacity-30" />
                )}

                {/* Overlay Badges */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent p-6 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <div className="flex flex-wrap gap-2">
                        <span className="rounded-lg bg-white/20 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                            {club.primarySport}
                        </span>
                        <span className="rounded-lg bg-white/20 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                            {club.clubType.replace('_', ' ')}
                        </span>
                    </div>
                </div>

                {/* Verified Badge */}
                {club.verified && (
                    <div className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-white shadow-xl ring-4 ring-white">
                        <ShieldCheck className="h-4 w-4" />
                    </div>
                )}

                {/* City Badge */}
                {club.city && (
                    <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-xl bg-white/90 px-3 py-1.5 text-[10px] font-extrabold text-charcoal shadow-sm backdrop-blur-sm">
                        <MapPin className="h-3 w-3 text-primary" />
                        {club.city.toUpperCase()}
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col p-8 lg:p-10">
                <div className="mb-4 flex items-start justify-between">
                    <h3 className="line-clamp-1 font-heading text-2xl font-bold text-charcoal transition-colors group-hover:text-primary">
                        {club.name}
                    </h3>
                </div>

                {club.tagline && (
                    <p className="mb-3 text-sm font-bold text-primary/60 uppercase tracking-widest leading-none">
                        {club.tagline}
                    </p>
                )}

                <p className="line-clamp-3 text-sm leading-relaxed text-charcoal/60">
                    {club.description}
                </p>

                <div className="mt-auto pt-8">
                    <div className="flex items-center justify-between border-t border-charcoal/5 pt-6">
                        <div className="flex -space-x-1">
                            {/* Social Mini Icons */}
                            {club.instagram && <div className="rounded-full bg-light-grey p-1.5 text-charcoal/40 group-hover:text-primary transition-colors"><Instagram className="h-3.5 w-3.5" /></div>}
                            {club.website && <div className="rounded-full bg-light-grey p-1.5 text-charcoal/40 group-hover:text-primary transition-colors"><Globe className="h-3.5 w-3.5" /></div>}
                            {club.strava && <div className="rounded-full bg-light-grey p-1.5 text-charcoal/40 group-hover:text-primary transition-colors"><ExternalLink className="h-3.5 w-3.5" /></div>}
                        </div>

                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-tighter text-primary">
                            Explore Club
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
}
