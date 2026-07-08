'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const QUOTES = [
  { id: 1, main: 'The body achieves what the mind ', accent: 'believes.' },
  { id: 2, main: 'One run can change your day. Many runs can ', accent: 'change your life.' },
  { id: 3, main: 'Consistency beats ', accent: 'intensity.' },
  { id: 4, main: 'Movement is ', accent: 'medicine.' },
  { id: 5, main: 'Show up. Every. ', accent: 'Single. Day.' },
];

export function QuotesSlider() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setIndex((i) => (i + 1) % QUOTES.length);
    }, 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="border-t border-white/10 bg-charcoal py-16 text-white md:py-20">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/40">
          Words to run by
        </p>
        <div className="mt-6 flex min-h-[6rem] items-center justify-center md:min-h-[7rem]">
          <AnimatePresence mode="wait">
            <motion.blockquote
              key={QUOTES[index].id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="text-2xl font-medium leading-snug tracking-tight text-white/90 md:text-3xl"
            >
              {QUOTES[index].main}
              <span className="font-handwriting text-3xl text-primary md:text-4xl">
                {QUOTES[index].accent}
              </span>
            </motion.blockquote>
          </AnimatePresence>
        </div>
        <div className="mt-8 flex justify-center gap-2">
          {QUOTES.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={`h-1 rounded-full transition-all duration-300 ${
                i === index ? 'w-8 bg-white' : 'w-2 bg-white/25 hover:bg-white/50'
              }`}
              aria-label={`Quote ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
