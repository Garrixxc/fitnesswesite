'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

const PHRASE = 'MOVEMENT UNITES US — ';

export function MotionBanner() {
  const ref = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  // Marquee drifts with scroll — cinematic, no autoplay loop needed
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);

  return (
    <section
      ref={ref}
      className="overflow-hidden border-t border-white/10 bg-[#151515] py-16 md:py-24"
      aria-label="Movement unites us"
    >
      <motion.div
        className="flex whitespace-nowrap"
        style={prefersReducedMotion ? undefined : { x }}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="shrink-0 pr-6 text-6xl font-bold tracking-tight text-transparent md:text-8xl"
            style={{ WebkitTextStroke: '1.5px rgba(255,255,255,0.22)' }}
            aria-hidden={i > 0}
          >
            {PHRASE}
            <span
              className="font-handwriting font-normal text-primary"
              style={{ WebkitTextStroke: '0px' }}
            >
              join the cult.
            </span>
            {' — '}
          </span>
        ))}
      </motion.div>
    </section>
  );
}
