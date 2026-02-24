'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Dumbbell, Users, TrendingUp } from 'lucide-react';
import { LottieAnimation } from '@/components/athletecult/LottieAnimation';
import trainingData from '../../../../public/animations/training.json';
import communityData from '../../../../public/animations/community.json';
import progressData from '../../../../public/animations/progress.json';

const CARDS = [
  {
    id: 'training',
    title: 'Training',
    subtitle: 'Build consistency.',
    icon: Dumbbell,
    animationData: trainingData as object,
  },
  {
    id: 'community',
    title: 'Community',
    subtitle: 'Find your people.',
    icon: Users,
    animationData: communityData as object,
  },
  {
    id: 'progress',
    title: 'Progress',
    subtitle: 'Track your movement.',
    icon: TrendingUp,
    animationData: progressData as object,
  },
];

export function AthleteCultureSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section className="border-b border-charcoal/10 bg-white py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          ref={ref}
          className="mb-14 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl font-bold tracking-tight text-charcoal md:text-4xl lg:text-5xl">
            Built For The Ones Who Show Up.
          </h2>
          <p className="mt-4 font-handwriting text-3xl text-charcoal md:text-4xl">
            Every. Single. Day.
          </p>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-3">
          {CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 24 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.12 }}
                whileHover={{ y: -6 }}
                className="group relative overflow-hidden rounded-3xl border border-charcoal/10 bg-gradient-to-br from-light-grey to-white p-8 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.06)] transition-shadow hover:shadow-[0_12px_40px_-8px_rgba(0,0,0,0.1)]"
              >
                <div className="relative flex h-32 items-center justify-center rounded-2xl bg-white/80">
                  <LottieAnimation
                    animationData={card.animationData}
                    className="h-24 w-24 opacity-80"
                    fallback={<Icon className="h-14 w-14 text-primary/40" />}
                  />
                </div>
                <h3 className="mt-6 text-xl font-bold text-charcoal">{card.title}</h3>
                <p className="mt-2 text-charcoal/70">{card.subtitle}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
