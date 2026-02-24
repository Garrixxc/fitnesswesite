'use client';

import { type ReactNode } from 'react';
import { LottieAnimation } from '@/components/athletecult/LottieAnimation';
import aboutData from '../../../../public/animations/about.json';
import communityData from '../../../../public/animations/community.json';
import fistbumpData from '../../../../public/animations/fistbump.json';
import progressData from '../../../../public/animations/progress.json';
import trainingData from '../../../../public/animations/training.json';
import triathlonData from '../../../../public/animations/triathlon.json';

type Props = {
  src: string;
  className?: string;
  fallback?: ReactNode;
};

/**
 * Legacy wrapper kept for backward compatibility.
 * Maps .lottie src paths → imported JSON → <LottieAnimation />.
 * No WASM, no workers — safe on iOS Safari.
 */
const ANIMATION_MAP: Record<string, object> = {
  '/animations/about.lottie': aboutData as object,
  '/animations/community.lottie': communityData as object,
  '/animations/fistbump.lottie': fistbumpData as object,
  '/animations/progress.lottie': progressData as object,
  '/animations/training.lottie': trainingData as object,
  '/animations/triathlon.lottie': triathlonData as object,
};

export function LottieOrPlaceholder({ src, className = '', fallback }: Props) {
  const animationData = ANIMATION_MAP[src] ?? null;

  if (!animationData) {
    return fallback ? <>{fallback}</> : null;
  }

  return (
    <LottieAnimation
      animationData={animationData}
      className={className}
      fallback={fallback}
    />
  );
}
