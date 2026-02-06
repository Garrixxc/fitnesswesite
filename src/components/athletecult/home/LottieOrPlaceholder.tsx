'use client';

import { useState } from 'react';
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

export function LottieOrPlaceholder({ src, className = '', fallback }: Props) {
  const [error, setError] = useState(false);

  if (error && fallback) return <>{fallback}</>;
  if (error) return null;

  return (
    <div className={className}>
      <DotLottieReact
        src={src}
        autoplay
        loop
        dotLottieRefCallback={(dotLottie) => {
          dotLottie?.addEventListener?.('loadError', () => setError(true));
        }}
      />
    </div>
  );
}
