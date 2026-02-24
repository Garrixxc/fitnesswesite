'use client';

import { useState, useCallback, useEffect, Component, type ReactNode } from 'react';
import dynamic from 'next/dynamic';

const DotLottieReact = dynamic(
  () => import('@lottiefiles/dotlottie-react').then((m) => m.DotLottieReact),
  { ssr: false }
);

type Props = {
  src: string;
  className?: string;
  fallback?: React.ReactNode;
};

class LottieErrorBoundary extends Component<
  { fallback?: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError && this.props.fallback) return this.props.fallback;
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export function LottieOrPlaceholder({ src, className = '', fallback }: Props) {
  const [error, setError] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);

    // Timeout fallback: if the animation hasn't rendered in 4s, show the fallback
    const timer = setTimeout(() => {
      setError(true);
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  const handleLoadSuccess = useCallback(() => {
    // Animation loaded successfully — cancel the timeout by marking no error
    setError(false);
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleLoadError = useCallback((e?: any) => {
    console.error(`Lottie load error for ${src}:`, e);
    setError(true);
  }, [src]);

  const dotLottieRefCallback = useCallback(
    (ref: unknown) => {
      const dotLottie = ref as {
        addEventListener?: (type: string, fn: (e?: unknown) => void) => void;
        play?: () => void;
      } | null;
      if (!dotLottie) return;

      if (typeof dotLottie.play === 'function') {
        setTimeout(() => { dotLottie.play?.(); }, 200);
      }

      if (typeof dotLottie.addEventListener !== 'function') return;
      try {
        (dotLottie.addEventListener as (type: string, fn: (e?: unknown) => void) => void)(
          'loadError', handleLoadError
        );
        (dotLottie.addEventListener as (type: string, fn: (e?: unknown) => void) => void)(
          'load', handleLoadSuccess
        );
      } catch {
        // ignore if event not supported
      }
    },
    [handleLoadError, handleLoadSuccess]
  );

  if (!isMounted) return <div className={`flex items-center justify-center min-h-[100px] ${className}`} />;
  if (error && fallback) return <>{fallback}</>;
  if (error) return null;

  const absoluteSrc = src.startsWith('http') ? src : `${window.location.origin}${src}`;

  return (
    <LottieErrorBoundary fallback={fallback}>
      <div className={`relative flex items-center justify-center min-h-[100px] overflow-hidden ${className}`}>
        <DotLottieReact
          key={absoluteSrc}
          src={absoluteSrc}
          autoplay
          loop
          style={{ width: '100%', height: '100%', display: 'block' }}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          dotLottieRefCallback={dotLottieRefCallback as any}
        />
      </div>
    </LottieErrorBoundary>
  );
}
