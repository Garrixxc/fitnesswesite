'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { MapPin, Download, Link as LinkIcon, Target, Calendar, Zap } from 'lucide-react';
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

// Sport-specific stick figure SVGs
const SPORT_ILLUSTRATIONS: Record<string, string> = {
    RUNNING: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="15" r="8" stroke="currentColor" stroke-width="2.5"/>
    <path d="M50 23 L50 50 M50 35 L35 45 M50 35 L65 30 M50 50 L35 75 M50 50 L70 80" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,
    CYCLING: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="45" cy="12" r="7" stroke="currentColor" stroke-width="2.5"/>
    <path d="M45 19 L45 35 M45 25 L35 30 M45 25 L60 22 M45 35 L30 50 M45 35 L65 50" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="25" cy="70" r="15" stroke="currentColor" stroke-width="2.5"/>
    <circle cx="75" cy="70" r="15" stroke="currentColor" stroke-width="2.5"/>
    <path d="M30 50 L25 70 M65 50 L75 70" stroke="currentColor" stroke-width="2.5"/>
  </svg>`,
    SWIMMING: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="55" cy="20" r="8" stroke="currentColor" stroke-width="2.5"/>
    <path d="M55 28 L55 45 M55 35 L75 30 M55 35 L35 40 M55 45 L70 60 M55 45 L40 55" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M20 75 Q30 70 40 75 T60 75 T80 75" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>
  </svg>`,
    GYM: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="18" r="8" stroke="currentColor" stroke-width="2.5"/>
    <path d="M50 26 L50 50 M50 35 L30 40 M50 35 L70 40 M50 50 L40 75 M50 50 L60 75" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="25" y="38" width="10" height="4" fill="currentColor"/>
    <rect x="65" y="38" width="10" height="4" fill="currentColor"/>
  </svg>`,
    YOGA: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="20" r="8" stroke="currentColor" stroke-width="2.5"/>
    <path d="M50 28 L50 55 M50 40 L30 35 M50 40 L70 35 M50 55 L35 80 M50 55 L65 80" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,
    TREK: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="48" cy="15" r="7" stroke="currentColor" stroke-width="2.5"/>
    <path d="M48 22 L48 45 M48 30 L38 38 M48 30 L60 25 M48 45 L38 70 M48 45 L58 72" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M20 75 L35 65 L50 70 L65 60 L80 75" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>
  </svg>`,
    DEFAULT: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="18" r="8" stroke="currentColor" stroke-width="2.5"/>
    <path d="M50 26 L50 50 M50 35 L35 42 M50 35 L65 42 M50 50 L38 75 M50 50 L62 75" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,
};

interface CultCardProps {
    displayName: string | null;
    homeCity: string | null;
    sports: string[];
    eventTypesBySport: Record<string, string[]>;
    goal: string | null;
    fitnessLevel: string | null;
    availability: string[];
    mantra: string | null;
    image: string | null;
    isPublic: boolean;
    publicProfileSlug: string | null;
    onTogglePublic: (isPublic: boolean) => void;
}

export function CultCard({
    displayName,
    homeCity,
    sports,
    eventTypesBySport,
    goal,
    fitnessLevel,
    availability,
    mantra,
    image,
    isPublic,
    publicProfileSlug,
    onTogglePublic,
}: CultCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);

    // Get primary sport for illustration
    const primarySport = sports[0] || 'DEFAULT';
    const illustration = SPORT_ILLUSTRATIONS[primarySport] || SPORT_ILLUSTRATIONS.DEFAULT;

    // Get all event types across sports
    const allEventTypes = Object.values(eventTypesBySport).flat();

    const handleDownload = async () => {
        if (!cardRef.current) return;

        try {
            // Clone the node to avoid modifying the original
            const dataUrl = await toPng(cardRef.current, {
                quality: 1,
                pixelRatio: 3, // Higher resolution for mobile
                cacheBust: true,
                skipAutoScale: true,
                style: {
                    transform: 'scale(1)',
                    transformOrigin: 'top left',
                },
                filter: (node) => {
                    // Skip problematic elements that cause rendering issues
                    const exclusionClasses = ['backdrop-blur-sm'];
                    if (node.classList) {
                        return !exclusionClasses.some(className =>
                            node.classList.contains(className)
                        );
                    }
                    return true;
                },
            });

            const link = document.createElement('a');
            link.download = `${displayName || 'athlete'}-cultcard.png`;
            link.href = dataUrl;
            link.click();

            toast.success('CultCard downloaded!');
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
                className="relative overflow-hidden rounded-3xl bg-charcoal"
                style={{
                    aspectRatio: '9/16',
                    width: '100%',
                    maxWidth: '400px',
                    padding: '32px',
                }}
            >
                {/* Sport Illustration - Background */}
                <div
                    className="absolute right-0 top-0 h-full w-full opacity-[0.08]"
                    dangerouslySetInnerHTML={{ __html: illustration }}
                    style={{ color: '#ffffff' }}
                />

                {/* Accent Lines */}
                <div className="absolute left-0 top-0 h-1 w-20 bg-primary" />
                <div className="absolute bottom-0 right-0 h-1 w-20 bg-primary" />

                {/* Content */}
                <div className="relative flex h-full flex-col justify-between">
                    {/* Top Section - Avatar & Name */}
                    <div className="space-y-4">
                        {/* Avatar */}
                        <div className="mx-auto h-20 w-20 overflow-hidden rounded-full border-4 border-primary/30 shadow-lg">
                            {image ? (
                                <Image
                                    src={image}
                                    alt={displayName || 'Athlete'}
                                    width={80}
                                    height={80}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center bg-primary/20 text-2xl font-bold text-white">
                                    {(displayName || 'A').charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>

                        {/* Name */}
                        <div className="text-center">
                            <h2 className="text-2xl font-bold tracking-tight text-white">
                                {displayName || 'Athlete'}
                            </h2>
                            {homeCity && (
                                <p className="mt-1 flex items-center justify-center gap-1 text-sm text-white/60">
                                    <MapPin className="h-3.5 w-3.5" />
                                    {homeCity}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Middle Section - Stats Grid */}
                    <div className="space-y-3">
                        {/* Sports */}
                        {sports.length > 0 && (
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-sm">
                                <p className="mb-2 text-center text-xs font-bold uppercase tracking-wider text-white/50">
                                    Sports
                                </p>
                                <div className="flex flex-wrap justify-center gap-2">
                                    {sports.slice(0, 3).map((sport) => (
                                        <div
                                            key={sport}
                                            className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
                                        >
                                            {sport.charAt(0) + sport.slice(1).toLowerCase()}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Goal & Level */}
                        <div className="grid grid-cols-2 gap-2">
                            {goal && (
                                <div className="rounded-xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-sm">
                                    <div className="flex items-center justify-center gap-1 text-white/50">
                                        <Target className="h-3 w-3" />
                                        <p className="text-[10px] font-bold uppercase tracking-wider">Goal</p>
                                    </div>
                                    <p className="mt-1 text-center text-xs font-semibold text-white">
                                        {goal.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                                    </p>
                                </div>
                            )}
                            {fitnessLevel && (
                                <div className="rounded-xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-sm">
                                    <div className="flex items-center justify-center gap-1 text-white/50">
                                        <Zap className="h-3 w-3" />
                                        <p className="text-[10px] font-bold uppercase tracking-wider">Level</p>
                                    </div>
                                    <p className="mt-1 text-center text-xs font-semibold text-white">
                                        {fitnessLevel}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Event Types */}
                        {allEventTypes.length > 0 && (
                            <div className="rounded-xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-sm">
                                <p className="mb-1.5 text-center text-[10px] font-bold uppercase tracking-wider text-white/50">
                                    Interested In
                                </p>
                                <div className="flex flex-wrap justify-center gap-1.5">
                                    {allEventTypes.slice(0, 4).map((type, idx) => (
                                        <span
                                            key={idx}
                                            className="rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-medium text-primary"
                                        >
                                            {type}
                                        </span>
                                    ))}
                                    {allEventTypes.length > 4 && (
                                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/60">
                                            +{allEventTypes.length - 4}
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Availability */}
                        {availability.length > 0 && (
                            <div className="rounded-xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-sm">
                                <div className="flex items-center justify-center gap-1 text-white/50">
                                    <Calendar className="h-3 w-3" />
                                    <p className="text-[10px] font-bold uppercase tracking-wider">Available</p>
                                </div>
                                <p className="mt-1 text-center text-xs text-white">
                                    {availability.join(', ')}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Bottom Section - Mantra & Branding */}
                    <div className="space-y-3">
                        {/* Mantra */}
                        {mantra && (
                            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3 text-center backdrop-blur-sm">
                                <p className="font-handwriting text-sm italic text-white">
                                    "{mantra}"
                                </p>
                            </div>
                        )}

                        {/* Branding */}
                        <div className="text-center">
                            <p className="font-handwriting text-2xl text-primary">AthleteCult</p>
                            <p className="mt-0.5 text-[10px] font-medium uppercase tracking-widest text-white/40">
                                CultCard
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
                {/* Make Public Toggle */}
                <div className="flex items-center justify-between rounded-2xl border border-charcoal/10 bg-white p-4">
                    <div>
                        <p className="text-sm font-semibold text-charcoal">Make my CultCard public</p>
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
