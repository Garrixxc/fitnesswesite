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

      // Force play in case autoplay is suppressed on mobile
      if (typeof dotLottie.play === 'function') {
        setTimeout(() => { dotLottie.play?.(); }, 200);
      }

      if (typeof dotLottie.addEventListener !== 'function') return;
      try {
        (dotLottie.addEventListener as (type: string, fn: (e?: unknown) => void) => void)(
          'loadError',
          handleLoadError
        );
      } catch {
        // ignore if event not supported
      }
    },
    [handleLoadError]
  );

  if (!isMounted) return <div className={`flex items-center justify-center min-h-[100px] ${className}`} />;
  if (error && fallback) return <>{fallback}</>;
  if (error) return null;

  // Use an absolute URL so the Lottie runtime can fetch the file correctly
  // when the page is accessed from a mobile device on the local network.
  const absoluteSrc = src.startsWith('http') ? src : `${window.location.origin}${src}`;

  return (
    <LottieErrorBoundary fallback={fallback}>
      <div className={`relative flex items-center justify-center min-h-[100px] overflow-hidden outline outline-1 outline-red-500/30 ${className}`}>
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
