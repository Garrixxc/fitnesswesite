'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const IMAGES = [
  { src: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600', alt: 'Runner' },
  { src: 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=600', alt: 'Cyclist' },
  { src: 'https://images.unsplash.com/photo-1519315901367-f34ff9154487?w=600', alt: 'Swimmer' },
  { src: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600', alt: 'Stretching' },
  { src: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b0f?w=600', alt: 'Running shoes' },
  { src: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=600', alt: 'Sunrise training' },
];

export function ImageStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section className="border-b border-charcoal/10 bg-white py-16 md:py-20">
      <div ref={ref} className="overflow-x-auto scrollbar-hide">
        <div className="flex gap-6 px-6 pb-4 md:justify-center md:gap-8">
          {IMAGES.map((img, i) => (
            <motion.div
              key={img.alt}
              initial={{ opacity: 0, y: 24 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="relative h-56 w-72 flex-shrink-0 overflow-hidden rounded-2xl bg-light-grey shadow-[0_4px_24px_-4px_rgba(0,0,0,0.08)] md:h-64 md:w-80"
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(max-width: 768px) 288px, 320px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/20 to-transparent opacity-0 transition-opacity duration-300 hover:opacity-100" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
