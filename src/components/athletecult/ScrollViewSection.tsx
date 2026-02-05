'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const defaultVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

type Props = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  variants?: typeof defaultVariants;
};

export function ScrollViewSection({
  children,
  className = '',
  delay = 0,
  duration = 0.5,
  variants = defaultVariants,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={{
        hidden: variants.hidden,
        visible: {
          ...variants.visible,
          transition: { duration, delay },
        },
      }}
    >
      {children}
    </motion.div>
  );
}
