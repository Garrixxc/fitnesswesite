'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ShieldCheck, Globe, Instagram, Facebook } from 'lucide-react';
import type { Sport } from '@/generated/client';

const SPORT_TINT: Record<string, string> = {
    RUN:       '#F2EDE6',
    CYCLING:   '#E6EBE7',
    SWIM:      '#E4EAEC',
    TRIATHLON: '#1A1A1A',
    TREK:      '#ECE6D9',
    OTHER:     '#EEECE8',
};

const SPORT_LABELS: Record<string, string> = {
    RUN:       'Running',
    CYCLING:   'Cycling',
    SWIM:      'Swimming',
    TRIATHLON: 'Triathlon',
    TREK:      'Trekking',
    OTHER:     'Fitness',
};

interface ClubCardProps {
    // Loose typing — the page passes a Prisma Club row, but we read defensively.
    club: {
        id: string;
        slug?: string | null;
        name: string;
        tagline?: string | null;
        description: string;
        primarySport: Sport;
        clubType: string;
        city?: string | null;
        country?: string | null;
        verified?: boolean;
        coverImage?: string | null;
        logo?: string | null;
        website?: string | null;
        instagram?: string | null;
        facebook?: string | null;
    };
}

/**
 * Editorial club card — sport-tinted backdrop with the club name as the
 * typographic protagonist, mirroring EventCard / TrainingPlanCard. If a cover
 * image is present it sits behind the type, blurred and tinted (same
 * hover-reveal pattern as the event card).
 */
export function ClubCard({ club }: ClubCardProps) {
    const sport   = club.primarySport ?? 'OTHER';
    const tint    = SPORT_TINT[sport] ?? SPORT_TINT.OTHER;
    const isDark  = sport === 'TRIATHLON';
    const fg      = isDark ? '#FFFFFF' : '#111111';
    const sportLabel = SPORT_LABELS[sport] ?? sport;

    const cover    = club.coverImage ?? club.logo ?? null;
    const cityLine = [club.city, club.country].filter(Boolean).join(', ');

    return (
        <Link
            href={club.slug ? `/clubs/${club.slug}` : '#'}
            className="group block h-full"
        >
            <div
                className="relative aspect-[4/5] overflow-hidden rounded-xl"
                style={{ backgroundColor: tint, color: fg }}
            >
                {/* Image backdrop (optional) — softened by default, reveals on hover */}
                {cover && (
                    <Image
                        src={cover}
                        alt={club.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className={
                            'object-cover transition-all duration-[800ms] ease-out ' +
                            'group-hover:opacity-100 group-hover:blur-0 group-hover:scale-[1.03] ' +
                            'group-hover:[mix-blend-mode:normal] ' +
                            (isDark
                                ? 'opacity-45 blur-[2px] mix-blend-luminosity'
                                : 'opacity-50 blur-[2px] mix-blend-multiply')
                        }
                    />
                )}

                {/* Tint wash — softens the image, fades on hover */}
                {cover && (
                    <div
                        className="absolute inset-0 transition-opacity duration-[800ms] group-hover:opacity-0"
                        style={{ backgroundColor: tint, opacity: isDark ? 0.5 : 0.4 }}
                    />
                )}

                {/* Soft radial behind the wordmark for visual texture */}
                <div
                    className="pointer-events-none absolute -left-16 -top-20 h-72 w-72 rounded-full blur-3xl"
                    style={{ backgroundColor: '#FFFFFF', opacity: isDark ? 0.06 : 0.55 }}
                />

                {/* Bottom gradient — keeps the wordmark legible over images */}
                <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 transition-opacity duration-[800ms]"
                    style={{
                        background: `linear-gradient(to top, ${tint} 0%, transparent 100%)`,
                        opacity: isDark ? 0.85 : 0.95,
                    }}
                />

                {/* Top-right — verified badge (subtle, not the loud blue ring) */}
                {club.verified && (
                    <div
                        className="absolute right-5 top-5 z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur-sm"
                        style={{
                            backgroundColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.7)',
                            color: fg,
                        }}
                        title="Verified club"
                    >
                        <ShieldCheck className="h-3 w-3" />
                        Verified
                    </div>
                )}

                {/* Top-left — sport label */}
                <div className="absolute left-6 top-6 z-10">
                    <p
                        className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                        style={{ color: fg, opacity: 0.65 }}
                    >
                        {sportLabel}
                    </p>
                    {cityLine && (
                        <p
                            className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em]"
                            style={{ color: fg, opacity: 0.45 }}
                        >
                            {cityLine}
                        </p>
                    )}
                </div>

                {/* Bottom — club name as the protagonist, mirrors city on EventCard */}
                <p
                    className="absolute bottom-5 left-6 right-6 z-10 line-clamp-3 font-semibold leading-[0.92] tracking-tight transition-transform duration-[600ms] ease-out group-hover:-translate-y-0.5"
                    style={{
                        fontSize: 'clamp(1.75rem, 4.2vw, 2.75rem)',
                        color:    fg,
                        opacity:  isDark ? 0.97 : 0.92,
                    }}
                    title={club.name}
                >
                    {club.name}
                </p>
            </div>

            {/* Below the card — tagline / description + socials + View */}
            <div className="mt-4 px-0.5">
                <p className="line-clamp-2 text-sm leading-relaxed text-charcoal/70">
                    {club.tagline ?? club.description}
                </p>

                <div className="mt-3 flex items-center justify-between gap-4 border-t border-charcoal/10 pt-3">
                    <div className="flex items-center gap-2 text-charcoal/40">
                        {club.website   && <Globe className="h-3.5 w-3.5" />}
                        {club.instagram && <Instagram className="h-3.5 w-3.5" />}
                        {club.facebook  && <Facebook className="h-3.5 w-3.5" />}
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-charcoal">
                        Visit club
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                </div>
            </div>
        </Link>
    );
}
