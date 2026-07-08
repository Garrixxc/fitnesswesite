'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';

/**
 * Cinematic full-bleed hero — rotating video carousel with editorial type.
 *
 * Videos are expected at the `video` paths below (H.264 MP4, 16:9,
 * 5–10 s seamless loops, ideally < 5 MB each). Until a video exists, the
 * slide automatically falls back to its poster image, so this component is
 * safe to ship before the footage lands. Drop the MP4s into
 * `public/videos/hero/` and the carousel upgrades itself — no code changes.
 *
 * Motion notes:
 * - Slides auto-advance every SLIDE_MS with a slow crossfade.
 * - Headline re-animates per slide with a masked line-rise.
 * - Whole hero fades + parallaxes out on scroll.
 * - prefers-reduced-motion: videos never play; posters shown; no auto-advance.
 */

const SLIDE_MS = 8000;

interface Slide {
    id: string;
    video: string;
    poster: string;
    eyebrow: string;
    /** Headline lines — last line gets the handwriting accent treatment */
    lines: [string, string];
    sub: string;
}

const SLIDES: Slide[] = [
    {
        id: 'run',
        video: '/videos/hero/run.mp4',
        poster: '/banners/hero-run.jpg',
        eyebrow: 'Running · India',
        lines: ['Every street', 'is a start line.'],
        sub: 'Marathons, 10Ks, and midnight crews across 30+ Indian cities.',
    },
    {
        id: 'tri',
        video: '/videos/hero/tri.mp4',
        poster: '/banners/tri.jpg',
        eyebrow: 'Triathlon · Endurance',
        lines: ['Swim. Bike. Run.', 'Repeat forever.'],
        sub: 'Expert training plans that take you from first brick to full Ironman.',
    },
    {
        id: 'cult',
        video: '/videos/hero/community.mp4',
        poster: '/banners/pickleball.jpg',
        eyebrow: 'Community · Clubs',
        lines: ['Find your pace.', 'Find your people.'],
        sub: 'Running crews and cycling collectives — from Bandra to Boston.',
    },
];

export function HeroCinematic() {
    const sectionRef = useRef<HTMLElement>(null);
    const prefersReducedMotion = useReducedMotion();

    const [active, setActive] = useState(0);
    // Videos that failed to load (missing file) — slide falls back to poster
    const [failed, setFailed] = useState<Record<string, boolean>>({});
    const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ['start start', 'end start'],
    });
    const contentY = useTransform(scrollYProgress, [0, 0.4], ['0px', '48px']);
    const contentOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
    const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);

    const goTo = useCallback((i: number) => {
        setActive(i % SLIDES.length);
    }, []);

    // Auto-advance
    useEffect(() => {
        if (prefersReducedMotion) return;
        const t = setTimeout(() => goTo(active + 1), SLIDE_MS);
        return () => clearTimeout(t);
    }, [active, goTo, prefersReducedMotion]);

    // Play only the active slide's video; pause the rest to save battery/CPU
    useEffect(() => {
        if (prefersReducedMotion) return;
        SLIDES.forEach((s, i) => {
            const v = videoRefs.current[s.id];
            if (!v) return;
            if (i === active && !failed[s.id]) {
                v.currentTime = 0;
                v.play().catch(() => setFailed(f => ({ ...f, [s.id]: true })));
            } else {
                v.pause();
            }
        });
    }, [active, failed, prefersReducedMotion]);

    const slide = SLIDES[active];

    return (
        <section
            ref={sectionRef}
            className="relative min-h-[92vh] overflow-hidden bg-charcoal text-white"
        >
            {/* ── Media layer — crossfading video/poster stack ─────────────── */}
            <motion.div className="absolute inset-0" style={{ scale: mediaScale }}>
                {SLIDES.map((s, i) => (
                    <div
                        key={s.id}
                        className="absolute inset-0 transition-opacity duration-[1600ms] ease-in-out"
                        style={{ opacity: i === active ? 1 : 0 }}
                        aria-hidden={i !== active}
                    >
                        {/* Poster always renders underneath — instant paint + fallback */}
                        <Image
                            src={s.poster}
                            alt=""
                            fill
                            priority={i === 0}
                            sizes="100vw"
                            className="object-cover"
                        />
                        {!prefersReducedMotion && !failed[s.id] && (
                            <video
                                ref={(el) => { videoRefs.current[s.id] = el; }}
                                muted
                                loop
                                playsInline
                                preload={i === 0 ? 'auto' : 'metadata'}
                                poster={s.poster}
                                onError={() => setFailed(f => ({ ...f, [s.id]: true }))}
                                className="absolute inset-0 h-full w-full object-cover"
                            >
                                <source src={s.video} type="video/mp4" />
                            </video>
                        )}
                    </div>
                ))}

                {/* Cinematic grade — vignette + bottom gradient for type legibility */}
                <div className="absolute inset-0 bg-charcoal/30" />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/25 to-charcoal/40" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_45%,transparent_40%,rgba(17,17,17,0.55)_100%)]" />
            </motion.div>

            {/* ── Content layer ─────────────────────────────────────────────── */}
            <motion.div
                className="relative mx-auto flex min-h-[92vh] max-w-7xl flex-col justify-end px-6 pb-28 pt-40 md:pb-32"
                style={{ y: contentY, opacity: contentOpacity }}
            >
                {/* Eyebrow — swaps per slide */}
                <AnimatePresence mode="wait">
                    <motion.p
                        key={`eyebrow-${slide.id}`}
                        className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/70"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                    >
                        {slide.eyebrow}
                    </motion.p>
                </AnimatePresence>

                {/* Headline — masked line-rise, re-animates per slide */}
                <div className="mt-5">
                    <AnimatePresence mode="wait">
                        <motion.h1
                            key={`headline-${slide.id}`}
                            className="font-bold leading-[0.95] tracking-[-0.02em]"
                            style={{ fontSize: 'clamp(2.75rem, 7.5vw, 6.5rem)' }}
                            initial="hidden"
                            animate="show"
                            exit="exit"
                            variants={{
                                show:  { transition: { staggerChildren: 0.12 } },
                                exit:  { transition: { staggerChildren: 0.05 } },
                            }}
                        >
                            {slide.lines.map((line, li) => (
                                <span key={li} className="block overflow-hidden pb-[0.08em]">
                                    <motion.span
                                        className={'block ' + (li === 1 ? 'font-handwriting font-normal text-primary' : '')}
                                        style={li === 1 ? { fontSize: '1.06em' } : undefined}
                                        variants={{
                                            hidden: { y: '110%' },
                                            show:   { y: '0%',   transition: { duration: 0.9,  ease: [0.22, 1, 0.36, 1] } },
                                            exit:   { y: '-110%', transition: { duration: 0.45, ease: [0.55, 0, 0.55, 0.2] } },
                                        }}
                                    >
                                        {line}
                                    </motion.span>
                                </span>
                            ))}
                        </motion.h1>
                    </AnimatePresence>
                </div>

                {/* Sub + CTAs */}
                <div className="mt-7 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                    <AnimatePresence mode="wait">
                        <motion.p
                            key={`sub-${slide.id}`}
                            className="max-w-md text-base leading-relaxed text-white/75 md:text-lg"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.35 } }}
                            exit={{ opacity: 0, transition: { duration: 0.25 } }}
                        >
                            {slide.sub}
                        </motion.p>
                    </AnimatePresence>

                    <motion.div
                        className="flex shrink-0 flex-wrap items-center gap-4"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.6 }}
                    >
                        <Link
                            href="/events"
                            className="group inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-4 text-sm font-bold text-charcoal transition-all hover:bg-primary hover:text-white active:scale-[0.98]"
                        >
                            Find your next race
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </Link>
                        <Link
                            href="/clubs"
                            className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-4 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:border-white/70 hover:bg-white/10"
                        >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            Join the cult
                        </Link>
                    </motion.div>
                </div>

                {/* Slide progress bars — clickable */}
                <div className="mt-12 flex items-center gap-3">
                    {SLIDES.map((s, i) => (
                        <button
                            key={s.id}
                            type="button"
                            onClick={() => goTo(i)}
                            aria-label={`Show slide: ${s.eyebrow}`}
                            className="group relative h-6 flex-1 max-w-[120px]"
                        >
                            <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-white/25 transition-colors group-hover:bg-white/40">
                                {i === active && !prefersReducedMotion && (
                                    <motion.span
                                        key={`progress-${active}`}
                                        className="absolute inset-y-0 left-0 bg-white"
                                        initial={{ width: '0%' }}
                                        animate={{ width: '100%' }}
                                        transition={{ duration: SLIDE_MS / 1000, ease: 'linear' }}
                                    />
                                )}
                                {i === active && prefersReducedMotion && (
                                    <span className="absolute inset-0 bg-white" />
                                )}
                            </span>
                        </button>
                    ))}
                    <span className="ml-2 text-[11px] font-semibold tabular-nums tracking-[0.2em] text-white/50">
                        0{active + 1} / 0{SLIDES.length}
                    </span>
                </div>
            </motion.div>

            {/* Scroll hint */}
            <motion.div
                className="pointer-events-none absolute bottom-7 left-1/2 hidden -translate-x-1/2 md:block"
                style={{ opacity: contentOpacity }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.4, duration: 0.8 }}
            >
                <motion.span
                    className="block h-9 w-[1.5px] bg-gradient-to-b from-white/0 via-white/60 to-white/0"
                    animate={prefersReducedMotion ? undefined : { y: [0, 6, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                />
            </motion.div>
        </section>
    );
}
