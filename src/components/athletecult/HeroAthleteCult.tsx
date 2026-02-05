'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export function HeroAthleteCult() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const textY = useTransform(scrollYProgress, [0, 0.4], ['0px', '40px']);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[90vh] overflow-hidden bg-light-grey"
    >
      {/* Parallax background */}
      <motion.div
        className="absolute inset-0 -z-10"
        style={{ y: bgY }}
      >
        <Image
          src="https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?q=80&w=2574&auto=format&fit=crop"
          alt="Athletes in motion"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-white/88 backdrop-blur-[1px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-transparent to-light-grey" />
      </motion.div>

      <div className="relative mx-auto flex min-h-[90vh] max-w-7xl flex-col items-center justify-center px-6 py-24 text-center md:py-32">
        <motion.div
          className="flex flex-col items-center"
          style={{ y: textY, opacity }}
        >
          {/* Main headline - sliding in feel via animation */}
          <motion.h1
            className="text-4xl font-bold tracking-tight text-charcoal sm:text-5xl md:text-6xl lg:text-7xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            Fuel Your Performance.
          </motion.h1>

          {/* Handwritten accent line */}
          <motion.p
            className="mt-4 font-handwriting text-4xl text-charcoal sm:text-5xl md:text-6xl lg:text-7xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
          >
            Every Step of the Way.
          </motion.p>

          <motion.p
            className="mt-6 max-w-xl text-base text-charcoal/70 sm:text-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            Discover and register for runs, cycles, swims, and triathlons. Join a community that moves.
          </motion.p>

          <motion.div
            className="mt-10"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <Link href="/events" className="btn-primary-ac group">
              Browse Events
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
