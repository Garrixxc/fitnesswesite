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

  const op0 = useTransform(scrollYProgress, [0, 0.15, 0.25], [0.15, 1, 1]);
  const op1 = useTransform(scrollYProgress, [0.15, 0.35, 0.45], [0.15, 1, 1]);
  const op2 = useTransform(scrollYProgress, [0.35, 0.55, 0.65], [0.15, 1, 1]);
  const op3 = useTransform(scrollYProgress, [0.55, 0.75, 0.85], [0.15, 1, 1]);

  const opacities = [op0, op1, op2, op3];

  return (
    <section
      ref={sectionRef}
      id="story"
      className="relative overflow-hidden border-t border-white/10 bg-[#151515] py-28 text-white md:py-36"
    >
      {/* Faint teal glow anchoring the accent line */}
      <div className="pointer-events-none absolute -bottom-40 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative mx-auto max-w-3xl px-6">
        <p className="mb-10 text-[11px] font-semibold uppercase tracking-[0.28em] text-white/40">
          The cult
        </p>
        <div className="space-y-5 md:space-y-7">
          {LINES.map((line, i) => (
            <motion.p
              key={i}
              style={{ opacity: opacities[i] }}
              className="text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
            >
              {line.accent ? (
                <span className="font-handwriting font-normal text-primary" style={{ fontSize: '1.15em' }}>
                  {line.text}
                </span>
              ) : (
                <span className="text-white/90">{line.text}</span>
              )}
            </motion.p>
          ))}
        </div>
      </div>
    </section>
  );
}
