'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Lottie from 'lottie-react';
import { useInView } from 'framer-motion';

type Props = {
    animationData: object;
    className?: string;
    fallback?: ReactNode;
    /** Speed multiplier (default 1) */
    speed?: number;
};

/**
 * <LottieAnimation />
 * Renders a Lottie animation using lottie-react (lottie-web, SVG renderer).
 * - No WASM, no WebWorkers — works on iOS Safari.
 * - Lazy loads when the element enters the viewport.
 * - Respects prefers-reduced-motion.
 * - Falls back to a static element on error.
 */
export function LottieAnimation({ animationData, className = '', fallback, speed = 1 }: Props) {
    const [hasError, setHasError] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const isInView = useInView(containerRef, { once: true, margin: '100px' });
    const lottieRef = useRef<any>(null);

    // Detect prefers-reduced-motion
    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        setReducedMotion(mq.matches);
        const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
        mq.addEventListener('change', handler);
        return () => mq.removeEventListener('change', handler);
    }, []);

    // Set playback speed once loaded
    useEffect(() => {
        if (lottieRef.current && speed !== 1) {
            lottieRef.current.setSpeed(speed);
        }
    }, [speed, isInView]);

    if (hasError && fallback) return <>{fallback}</>;
    if (hasError) return null;

    return (
        <div ref={containerRef} className={`${className}`}>
            {isInView && (
                <Lottie
                    lottieRef={lottieRef}
                    animationData={animationData}
                    loop={!reducedMotion}
                    autoplay={!reducedMotion}
                    rendererSettings={{ preserveAspectRatio: 'xMidYMid slice' }}
                    onError={() => setHasError(true)}
                    style={{ width: '100%', height: '100%' }}
                />
            )}
        </div>
    );
}
