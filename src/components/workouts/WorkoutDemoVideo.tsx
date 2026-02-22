'use client';

/**
 * WorkoutDemoVideo — looping background demo OR static image for a workout step.
 *
 * Features:
 *  - Image mode: renders a static image (great for yoga poses, etc.)
 *  - Video mode: autoplay (muted), loop, playsInline
 *  - Safari autoplay-failure fallback → "Tap to Play" overlay
 *  - Respects `prefers-reduced-motion` → poster + play button, no autoplay
 *  - Minimal manual controls: Play/Pause, Mute/Unmute
 *  - Optional attribution link
 *  - Keyboard accessible, aria-labeled
 */

import { useRef, useState, useEffect, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import type { VideoAttribution } from '@/lib/workout-videos';

/* ─── Props ─── */
export interface WorkoutDemoVideoProps {
    /** URL to the mp4 file (e.g. /videos/workouts/slug.mp4). May be empty if imageUrl is set. */
    mp4Url?: string;
    /** Optional static image URL — if set, renders an image instead of a video */
    imageUrl?: string;
    /** Optional poster image shown before video loads */
    posterUrl?: string;
    /** Workout title, used for accessible labels */
    title: string;
    /** Optional source attribution shown below the player */
    attribution?: VideoAttribution;
}

/* ─── Component ─── */
export function WorkoutDemoVideo({
    mp4Url,
    imageUrl,
    posterUrl,
    title,
    attribution,
}: WorkoutDemoVideoProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [showPlayOverlay, setShowPlayOverlay] = useState(false);
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
    const [hasError, setHasError] = useState(false);

    const isImageMode = !!imageUrl && !mp4Url;

    /* ── Reduced-motion detection ── */
    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        setPrefersReducedMotion(mq.matches);
        const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
        mq.addEventListener('change', handler);
        return () => mq.removeEventListener('change', handler);
    }, []);

    /* ── Handle video source changes (per-exercise switching) ── */
    useEffect(() => {
        if (isImageMode) return;

        setHasError(false);

        const video = videoRef.current;
        if (!video) return;

        // Reload the new source
        video.load();

        if (prefersReducedMotion) {
            setShowPlayOverlay(true);
            return;
        }

        const tryAutoplay = async () => {
            try {
                await video.play();
                setIsPlaying(true);
                setShowPlayOverlay(false);
            } catch {
                setShowPlayOverlay(true);
                setIsPlaying(false);
            }
        };

        const t = setTimeout(tryAutoplay, 150);
        return () => clearTimeout(t);
    }, [prefersReducedMotion, mp4Url, isImageMode]);

    /* ── Play / Pause ── */
    const togglePlay = useCallback(() => {
        const video = videoRef.current;
        if (!video) return;
        if (video.paused) {
            video.play().then(() => {
                setIsPlaying(true);
                setShowPlayOverlay(false);
            }).catch(() => {
                /* noop – browser still blocking */
            });
        } else {
            video.pause();
            setIsPlaying(false);
        }
    }, []);

    /* ── Mute / Unmute ── */
    const toggleMute = useCallback(() => {
        const video = videoRef.current;
        if (!video) return;
        video.muted = !video.muted;
        setIsMuted(video.muted);
    }, []);

    /* ── Error handling ── */
    const handleError = useCallback(() => {
        setHasError(true);
        setShowPlayOverlay(false);
    }, []);

    /* ── Render ── */
    return (
        <div className="flex flex-col gap-2">
            {/* Label */}
            <span className="text-xs font-bold uppercase tracking-wider text-charcoal/40">
                {isImageMode ? title : 'Workout Demo'}
            </span>

            {/* Media container — 16 : 9 */}
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-charcoal/10 bg-charcoal/5 shadow-card">
                {isImageMode ? (
                    /* ── Image mode ── */
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={imageUrl}
                        alt={`${title} demonstration`}
                        className="h-full w-full object-cover"
                    />
                ) : hasError ? (
                    /* Fallback when the video can't load at all */
                    <div className="flex h-full w-full items-center justify-center bg-charcoal/5">
                        {posterUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={posterUrl}
                                alt={`${title} preview`}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <span className="text-sm text-charcoal/40">Video unavailable</span>
                        )}
                    </div>
                ) : (
                    <>
                        <video
                            ref={videoRef}
                            className="h-full w-full object-cover"
                            src={mp4Url}
                            poster={posterUrl}
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            aria-label={`Demo video for ${title}`}
                            onError={handleError}
                            onPlay={() => setIsPlaying(true)}
                            onPause={() => setIsPlaying(false)}
                        />

                        {/* "Tap to Play" overlay (autoplay failed or reduced-motion) */}
                        {showPlayOverlay && (
                            <button
                                onClick={togglePlay}
                                className="absolute inset-0 z-10 flex items-center justify-center bg-charcoal/30 backdrop-blur-sm transition-opacity hover:bg-charcoal/40"
                                aria-label={`Play demo video for ${title}`}
                            >
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 shadow-lg transition-transform active:scale-90">
                                    <Play className="h-7 w-7 text-charcoal" fill="currentColor" />
                                </div>
                            </button>
                        )}

                        {/* Small control row — bottom-right */}
                        {!showPlayOverlay && (
                            <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5">
                                <button
                                    onClick={togglePlay}
                                    className="flex h-8 w-8 items-center justify-center rounded-full bg-charcoal/60 text-white backdrop-blur-sm transition-colors hover:bg-charcoal/80"
                                    aria-label={isPlaying ? 'Pause video' : 'Play video'}
                                >
                                    {isPlaying ? (
                                        <Pause className="h-3.5 w-3.5" />
                                    ) : (
                                        <Play className="h-3.5 w-3.5" fill="white" />
                                    )}
                                </button>
                                <button
                                    onClick={toggleMute}
                                    className="flex h-8 w-8 items-center justify-center rounded-full bg-charcoal/60 text-white backdrop-blur-sm transition-colors hover:bg-charcoal/80"
                                    aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                                >
                                    {isMuted ? (
                                        <VolumeX className="h-3.5 w-3.5" />
                                    ) : (
                                        <Volume2 className="h-3.5 w-3.5" />
                                    )}
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Attribution link */}
            {attribution && (
                <p className="text-xs text-charcoal/40">
                    {isImageMode ? 'Image' : 'Video'} credit:{' '}
                    <a
                        href={attribution.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-primary"
                    >
                        {attribution.author
                            ? `${attribution.author} via ${attribution.sourceName}`
                            : attribution.sourceName}
                    </a>
                </p>
            )}
        </div>
    );
}
