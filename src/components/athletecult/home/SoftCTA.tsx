'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export function SoftCTA() {
  return (
    <section className="relative overflow-hidden border-t border-white/10 bg-charcoal py-28 text-white md:py-36">
      {/* Teal glow behind the CTA */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[28rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/15 blur-3xl" />

      <div className="relative mx-auto max-w-3xl px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/40">
            Free to join
          </p>
          <h2 className="mt-5 text-4xl font-bold tracking-tight md:text-6xl">
            Your story
            <span className="font-handwriting font-normal text-primary"> starts now.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-white/60 md:text-lg">
            Races, plans, crews — everything you need to go from watching to
            starting. One profile, every start line.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/events"
              className="group inline-flex items-center gap-2.5 rounded-full bg-white px-8 py-4 text-sm font-bold text-charcoal transition-all hover:bg-primary hover:text-white active:scale-[0.98]"
            >
              Find your next race
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/signin"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-8 py-4 text-sm font-semibold text-white transition-all hover:border-white/60 hover:bg-white/10"
            >
              Create your profile
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
