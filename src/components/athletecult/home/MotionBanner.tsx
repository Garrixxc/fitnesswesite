'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { LottieAnimation } from '@/components/athletecult/LottieAnimation';
import triathlonData from '../../../../public/animations/triathlon.json';

export function MotionBanner() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 0.5, 1], ['5%', '-10%', '5%']);
  const opacity = useTransform(scrollYProgress, [0, 0.2], [0.4, 0.85]);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden border-y border-charcoal/10 bg-gradient-to-r from-warm-beige via-[#f8f6f3] to-warm-beige py-20 md:py-28"
    >
      <motion.div
        className="absolute inset-0 -z-10 opacity-30"
        style={{ y }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(242,237,230,0.9),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_50%,rgba(245,245,245,0.8),transparent_50%)]" />
      </motion.div>

      <motion.div
        className="absolute inset-0 flex items-center justify-center overflow-hidden opacity-[0.12]"
        style={{ opacity }}
      >
        <LottieAnimation
          animationData={triathlonData as object}
          className="h-full w-full max-w-2xl"
        />
      </motion.div>

      <div className="relative mx-auto max-w-4xl px-6 text-center">
        <motion.h2
          className="text-3xl font-bold tracking-tight text-charcoal md:text-4xl lg:text-5xl"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          Movement Unites Us.
        </motion.h2>
      </div>
    </section>
  );
}
