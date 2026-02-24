'use client';

import { LottieAnimation } from '@/components/athletecult/LottieAnimation';
import aboutData from '../../../public/animations/about.json';
import communityData from '../../../public/animations/community.json';
import fistbumpData from '../../../public/animations/fistbump.json';
import progressData from '../../../public/animations/progress.json';
import trainingData from '../../../public/animations/training.json';
import triathlonData from '../../../public/animations/triathlon.json';

const ANIMATIONS = [
    { name: 'about', data: aboutData },
    { name: 'community', data: communityData },
    { name: 'fistbump', data: fistbumpData },
    { name: 'progress', data: progressData },
    { name: 'training', data: trainingData },
    { name: 'triathlon', data: triathlonData },
];

/**
 * Smoke test page — open on iPhone to verify all animations render.
 * Route: /animation-test
 */
export default function AnimationTestPage() {
    return (
        <main className="min-h-screen bg-white p-6">
            <h1 className="mb-2 text-3xl font-bold text-charcoal">Animation Smoke Test</h1>
            <p className="mb-8 text-charcoal/60">
                All 6 animations should play on desktop and iPhone. If any are blank, check console errors.
            </p>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
                {ANIMATIONS.map(({ name, data }) => (
                    <div key={name} className="rounded-2xl border border-charcoal/10 p-4 text-center">
                        <LottieAnimation
                            animationData={data as object}
                            className="mx-auto h-40 w-40"
                            fallback={
                                <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-full bg-warm-beige text-5xl">
                                    🎭
                                </div>
                            }
                        />
                        <p className="mt-3 text-sm font-semibold text-charcoal">{name}.lottie → {name}.json</p>
                    </div>
                ))}
            </div>
            <p className="mt-8 text-xs text-charcoal/40">
                Renderer: lottie-react (lottie-web SVG). No WASM. Works on iOS Safari.
            </p>
        </main>
    );
}
