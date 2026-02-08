'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export function SoftCTA() {
  return (
    <section className="border-b border-charcoal/10 bg-white py-20 md:py-28">
      <div className="mx-auto max-w-2xl px-6 text-center">
        <motion.div
          className="rounded-3xl border border-charcoal/10 bg-gradient-to-br from-light-grey to-white p-10 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.06)] md:p-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-2xl font-bold tracking-tight text-charcoal md:text-3xl lg:text-4xl">
            Join AthleteCult Today
          </h2>
          <p className="mt-4 font-handwriting text-3xl text-charcoal md:text-4xl">
            Your story starts now.
          </p>
          <Link
            href="/profile"
            className="btn-primary-ac group mt-8 inline-flex items-center gap-2"
          >
            Get Started
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
