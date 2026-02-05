'use client';

import { motion } from 'framer-motion';

const stats = [
  { value: '500+', label: 'Events' },
  { value: '50k+', label: 'Registrations' },
  { value: '100+', label: 'Cities' },
];

export function StatsStrip() {
  return (
    <section className="border-y border-charcoal/10 bg-white py-8">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-12 gap-y-6 px-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            className="flex flex-col items-center border-charcoal/10 sm:border-r sm:pr-12 last:border-0 last:pr-0"
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
          >
            <span className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
              {stat.value}
            </span>
            <span className="mt-1 text-sm text-charcoal/60">{stat.label}</span>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
