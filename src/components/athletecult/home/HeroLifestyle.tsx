'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { LottieAnimation } from '@/components/athletecult/LottieAnimation';
import triathlonData from '../../../../public/animations/triathlon.json';

export function HeroLifestyle() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const textY = useTransform(scrollYProgress, [0, 0.35], ['0px', '32px']);
  const opacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
  const lottieOpacity = useTransform(scrollYProgress, [0, 0.5], [0.9, 0]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[90vh] overflow-hidden bg-gradient-to-br from-warm-beige via-[#faf9f7] to-white"
    >
      <motion.div className="absolute inset-0 -z-10" style={{ y: bgY }}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_20%,rgba(242,237,230,0.6),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_20%_80%,rgba(245,245,245,0.8),transparent)]" />
      </motion.div>

      <div className="relative mx-auto flex min-h-[90vh] max-w-7xl flex-col items-center justify-center px-6 py-20 md:flex-row md:items-center md:justify-between md:py-28 md:gap-12">
        <motion.div
          className="flex flex-1 flex-col items-center text-center md:items-start md:text-left"
          style={{ y: textY, opacity }}
        >
          <motion.p
            className="text-sm font-medium uppercase tracking-widest text-charcoal/60"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            AthleteCult
          </motion.p>
          <motion.h1
            className="mt-4 max-w-2xl text-4xl font-bold leading-tight tracking-tight text-charcoal sm:text-5xl md:text-6xl lg:text-7xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
          >
            Where Passion Meets Performance.
          </motion.h1>
          <motion.p
            className="mt-6 font-handwriting text-4xl text-charcoal sm:text-5xl md:text-6xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25, ease: 'easeOut' }}
          >
            Start Your Journey.
          </motion.p>
          <motion.p
            className="mt-6 max-w-md text-base text-charcoal/70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            A space for runners, cyclists, and everyone who believes in movement. Your tribe awaits.
          </motion.p>
          <motion.div
            className="mt-10 flex flex-wrap items-center justify-center gap-4 md:justify-start"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <Link href="/events" className="btn-primary-ac group">
              Explore AthleteCult
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-full border-2 border-charcoal/20 bg-white px-6 py-3.5 text-sm font-semibold text-charcoal transition-all hover:border-charcoal/40 hover:bg-light-grey"
            >
              Why We Exist
              <Sparkles className="h-4 w-4" />
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          className="relative mt-12 flex h-64 w-full max-w-md items-center justify-center rounded-3xl bg-warm-beige/10 md:mt-0 md:h-96 md:max-w-lg"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <LottieAnimation
              animationData={triathlonData as object}
              className="h-full w-full"
              fallback={
                <div className="flex h-48 w-48 items-center justify-center rounded-full bg-warm-beige/60 text-6xl">
                  🏊
                </div>
              }
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
