'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const items = [
  {
    title: 'Built for the ',
    accent: 'community',
    rest: ' — find events and crews that match your pace.',
  },
  {
    title: 'Focused on ',
    accent: 'performance',
    rest: ' — from your first 5K to your next PB.',
  },
  {
    title: 'Designed for ',
    accent: 'movement',
    rest: ' — run, ride, swim, tri. One platform.',
  },
];

export function WhyAthleteCult() {
  return (
    <section className="border-t border-charcoal/10 bg-white py-16 md:py-24">
      <div className="mx-auto max-w-3xl px-6 text-center">
        <motion.h2
          className="text-3xl font-bold tracking-tight text-charcoal md:text-4xl"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Why AthleteCult
        </motion.h2>
        <ul className="mt-12 space-y-8">
          {items.map((item, i) => (
            <WhyItem key={item.accent} item={item} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function WhyItem({
  item,
  index,
}: {
  item: (typeof items)[0];
  index: number;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <motion.li
      ref={ref}
      className="text-left text-lg text-charcoal/80 md:text-xl"
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      {item.title}
      <motion.span
        className="inline-block font-handwriting text-2xl text-charcoal md:text-3xl"
        initial={{ backgroundColor: 'transparent' }}
        animate={
          isInView
            ? { backgroundColor: ['transparent', 'rgba(242, 237, 230, 0.8)', 'transparent'] }
            : {}
        }
        transition={{ duration: 0.6, delay: index * 0.1 + 0.2 }}
      >
        {item.accent}
      </motion.span>
      {item.rest}
    </motion.li>
  );
}
