'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { MapPin, Download, Link as LinkIcon, Check } from 'lucide-react';
import { toPng } from 'html-to-image';
import { toast } from 'sonner';

const SPORTS_EMOJI: Record<string, string> = {
    RUNNING: '🏃',
    CYCLING: '🚴',
    SWIMMING: '🏊',
    TRIATHLON: '🏊🚴🏃',
    TREK: '🥾',
    GYM: '💪',
    YOGA: '🧘',
    OTHER: '⚡',
};

interface AthleteCardProps {
    displayName: string | null;
    homeCity: string | null;
    sports: string[];
    goal: string | null;
    mantra: string | null;
    image: string | null;
    isPublic: boolean;
    publicProfileSlug: string | null;
    onTogglePublic: (isPublic: boolean) => void;
}

export function AthleteCard({
    displayName,
    homeCity,
    sports,
    goal,
    mantra,
    image,
    isPublic,
    publicProfileSlug,
    onTogglePublic,
}: AthleteCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);

    const handleDownload = async () => {
        if (!cardRef.current) return;

        try {
            const dataUrl = await toPng(cardRef.current, {
                quality: 1,
                pixelRatio: 2,
                backgroundColor: '#ffffff',
            });

            const link = document.createElement('a');
            link.download = `${displayName || 'athlete'}-card.png`;
            link.href = dataUrl;
            link.click();

            toast.success('AthleteCard downloaded!');
        } catch (error) {
            console.error('Download error:', error);
            toast.error('Failed to download card');
        }
    };

    const handleCopyLink = () => {
        if (!publicProfileSlug) {
            toast.error('Make your profile public first');
            return;
        }

        const url = `${window.location.origin}/athlete/${publicProfileSlug}`;
        navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard!');
    };

    return (
        <div className="space-y-4">
            {/* Visual Card */}
            <div
                ref={cardRef}
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-white to-light-grey p-8 shadow-lg md:p-12"
                style={{ aspectRatio: '9/16', maxWidth: '400px' }}
            >
                {/* Decorative Background Pattern */}
                <div className="absolute inset-0 opacity-5">
                    <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-primary blur-3xl" />
                    <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-charcoal blur-3xl" />
                </div>

                {/* Content */}
                <div className="relative flex h-full flex-col justify-between">
                    {/* Top Section */}
                    <div className="space-y-4">
                        {/* Avatar */}
                        <div className="mx-auto h-24 w-24 overflow-hidden rounded-full border-4 border-white shadow-lg">
                            {image ? (
                                <Image
                                    src={image}
                                    alt={displayName || 'Athlete'}
                                    width={96}
                                    height={96}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center bg-light-grey text-3xl font-bold text-charcoal">
                                    {(displayName || 'A').charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>

                        {/* Name */}
                        <h2 className="text-center text-3xl font-bold tracking-tight text-charcoal">
                            {displayName || 'Athlete'}
                        </h2>

                        {/* City */}
                        {homeCity && (
                            <p className="flex items-center justify-center gap-1.5 text-sm text-charcoal/70">
                                <MapPin className="h-4 w-4" />
                                {homeCity}
                            </p>
                        )}
                    </div>

                    {/* Middle Section - Sports */}
                    {sports.length > 0 && (
                        <div className="space-y-3">
                            <p className="text-center text-xs font-bold uppercase tracking-wider text-charcoal/50">
                                My Sports
                            </p>
                            <div className="flex flex-wrap justify-center gap-2">
                                {sports.map((sport) => (
                                    <div
                                        key={sport}
                                        className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-charcoal shadow-sm"
                                    >
                                        <span className="text-base">{SPORTS_EMOJI[sport]}</span>
                                        <span>{sport.charAt(0) + sport.slice(1).toLowerCase()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Bottom Section */}
                    <div className="space-y-4">
                        {/* Goal */}
                        {goal && (
                            <div className="rounded-2xl bg-white/80 p-4 text-center shadow-sm backdrop-blur-sm">
                                <p className="text-xs font-bold uppercase tracking-wider text-charcoal/50">
                                    My Goal
                                </p>
                                <p className="mt-1 text-sm font-semibold text-charcoal">
                                    {goal.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                                </p>
                            </div>
                        )}

                        {/* Mantra */}
                        {mantra && (
                            <div className="text-center">
                                <p className="font-handwriting text-lg italic text-charcoal/80">
                                    "{mantra}"
                                </p>
                            </div>
                        )}

                        {/* Branding */}
                        <div className="text-center">
                            <p className="text-xs font-medium text-charcoal/40">AthleteCult</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
                {/* Make Public Toggle */}
                <div className="flex items-center justify-between rounded-2xl border border-charcoal/10 bg-white p-4">
                    <div>
                        <p className="text-sm font-semibold text-charcoal">Make my AthleteCard public</p>
                        <p className="mt-0.5 text-xs text-charcoal/60">
                            {isPublic ? 'Anyone with the link can view' : 'Only you can see this'}
                        </p>
                    </div>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={isPublic}
                        onClick={() => onTogglePublic(!isPublic)}
                        className={`
              relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
              ${isPublic ? 'bg-primary' : 'bg-charcoal/20'}
            `}
                    >
                        <span
                            className={`
                pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                ${isPublic ? 'translate-x-5' : 'translate-x-0'}
              `}
                        />
                    </button>
                </div>

                {/* Action Buttons */}
                <div className="grid gap-3 sm:grid-cols-2">
                    <button
                        type="button"
                        onClick={handleDownload}
                        className="flex items-center justify-center gap-2 rounded-full border-2 border-charcoal bg-white px-6 py-3 font-semibold text-charcoal transition-all hover:bg-charcoal hover:text-white active:scale-95"
                    >
                        <Download className="h-4 w-4" />
                        Download Image
                    </button>

                    <button
                        type="button"
                        onClick={handleCopyLink}
                        disabled={!isPublic}
                        className={`
              flex items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold transition-all active:scale-95
              ${isPublic
                                ? 'bg-primary text-white hover:bg-primary/90'
                                : 'cursor-not-allowed bg-charcoal/10 text-charcoal/40'
                            }
            `}
                    >
                        <LinkIcon className="h-4 w-4" />
                        Copy Public Link
                    </button>
                </div>

                {isPublic && publicProfileSlug && (
                    <div className="rounded-xl bg-primary/5 p-3 text-center">
                        <p className="text-xs text-charcoal/60">
                            Your public profile:{' '}
                            <span className="font-mono font-semibold text-primary">
                                /athlete/{publicProfileSlug}
                            </span>
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
