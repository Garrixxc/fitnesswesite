'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowUpRight, Dumbbell, Users, TrendingUp } from 'lucide-react';

const CARDS = [
  {
    id: 'training',
    index: '01',
    title: 'Training',
    subtitle: 'Expert plans for 5K to Ironman — and gym splits for everyone else.',
    icon: Dumbbell,
    href: '/train',
  },
  {
    id: 'community',
    index: '02',
    title: 'Community',
    subtitle: 'Running crews and cycling collectives, from Bandra to Boston.',
    icon: Users,
    href: '/clubs',
  },
  {
    id: 'progress',
    index: '03',
    title: 'Events',
    subtitle: '100+ races across India. Find the start line that scares you a little.',
    icon: TrendingUp,
    href: '/events',
  },
];

export function AthleteCultureSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section className="border-t border-white/10 bg-charcoal py-24 text-white md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          ref={ref}
          className="mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/40">
            What&apos;s inside
          </p>
          <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
            Built for the ones
            <br />
            who <span className="font-handwriting font-normal text-primary">show up.</span>
          </h2>
        </motion.div>

        <div className="grid gap-5 md:grid-cols-3">
          {CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 24 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.12 }}
              >
                <Link
                  href={card.href}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-8 transition-all duration-300 hover:-translate-y-1.5 hover:border-white/25 hover:bg-white/[0.07] md:p-10"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-sm font-semibold tabular-nums tracking-[0.2em] text-white/30">
                      {card.index}
                    </span>
                    <Icon className="h-5 w-5 text-primary opacity-80" />
                  </div>

                  <div className="mt-20 md:mt-28">
                    <h3 className="text-2xl font-bold tracking-tight md:text-3xl">
                      {card.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-white/60 md:text-base">
                      {card.subtitle}
                    </p>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 transition-colors group-hover:text-primary">
                      Explore
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
