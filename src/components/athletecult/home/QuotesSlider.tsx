'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const QUOTES = [
  { id: 1, main: 'The body achieves what the mind ', accent: 'believes.', author: '' },
  { id: 2, main: 'One run can change your day. Many runs can ', accent: 'change your life.', author: '' },
  { id: 3, main: 'Consistency beats intensity.', accent: '', author: '' },
  { id: 4, main: 'Movement is ', accent: 'medicine.', author: '' },
  { id: 5, main: 'Show up. Every. ', accent: 'Single. Day.', author: '' },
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
    <section className="border-y border-charcoal/10 bg-white py-12 md:py-16">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <AnimatePresence mode="wait">
          <motion.blockquote
            key={QUOTES[index].id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4 }}
            className="text-xl font-medium leading-relaxed text-charcoal md:text-2xl"
          >
            {QUOTES[index].main}
            {QUOTES[index].accent && (
              <span className="font-handwriting text-2xl text-[#0d9488] md:text-3xl">
                {QUOTES[index].accent}
              </span>
            )}
          </motion.blockquote>
        </AnimatePresence>
        <div className="mt-6 flex justify-center gap-2">
          {QUOTES.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? 'w-6 bg-charcoal' : 'w-1.5 bg-charcoal/25 hover:bg-charcoal/40'
              }`}
              aria-label={`Quote ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
