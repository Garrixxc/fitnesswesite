'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const LINES = [
  { text: 'AthleteCult is a space for', accent: false },
  { text: 'runners, cyclists, lifters,', accent: false },
  { text: 'weekend warriors, and', accent: false },
  { text: 'everyone who loves movement.', accent: true },
];

export function ScrollHighlightSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const op0 = useTransform(scrollYProgress, [0, 0.15, 0.25], [0.4, 1, 1]);
  const op1 = useTransform(scrollYProgress, [0.15, 0.35, 0.45], [0.4, 1, 1]);
  const op2 = useTransform(scrollYProgress, [0.35, 0.55, 0.65], [0.4, 1, 1]);
  const op3 = useTransform(scrollYProgress, [0.55, 0.75, 0.85], [0.4, 1, 1]);
  const acc0 = useTransform(scrollYProgress, [0, 0.2], [0.6, 1]);
  const acc1 = useTransform(scrollYProgress, [0.2, 0.4], [0.6, 1]);
  const acc2 = useTransform(scrollYProgress, [0.4, 0.6], [0.6, 1]);
  const acc3 = useTransform(scrollYProgress, [0.6, 0.8], [0.6, 1]);

  const opacities = [op0, op1, op2, op3];
  const accentOpacities = [acc0, acc1, acc2, acc3];

  return (
    <section
      ref={sectionRef}
      id="story"
      className="relative overflow-hidden border-y border-charcoal/10 bg-light-grey py-24 md:py-32"
    >
      <div className="mx-auto max-w-3xl px-6">
        <div className="space-y-6 md:space-y-8">
          {LINES.map((line, i) => (
            <motion.p
              key={i}
              style={{ opacity: opacities[i] }}
              className="text-2xl font-medium leading-relaxed text-charcoal md:text-3xl md:leading-relaxed"
            >
              {line.accent ? (
                <motion.span
                  style={{ opacity: accentOpacities[i] }}
                  className="font-handwriting text-3xl text-[#0d9488] md:text-4xl"
                >
                  {line.text}
                </motion.span>
              ) : (
                line.text
              )}
            </motion.p>
          ))}
        </div>
      </div>
    </section>
  );
}
