'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';

type Club = {
  id: string;
  slug: string | null;
  name: string;
  location?: string | null;
  logo?: string | null;
};

type Expert = {
  id: string;
  name: string;
  title: string;
  image?: string | null;
  specialties: string[];
};

type Props = {
  clubs: Club[];
  experts: Expert[];
};

export function ClubsAndExpertsSection({ clubs, experts }: Props) {
  return (
    <section className="bg-warm-beige py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-6">
        {/* Clubs */}
        <motion.div
          className="mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-charcoal md:text-4xl">
                Clubs
              </h2>
              <p className="mt-2 text-charcoal/70">Find your crew</p>
            </div>
            <Link
              href="/clubs"
              className="hidden items-center gap-1 text-sm font-semibold text-charcoal hover:underline sm:flex"
            >
              View all
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide md:flex-wrap md:overflow-visible">
            {clubs.slice(0, 6).map((club, i) => (
              <motion.div
                key={club.id}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="min-w-[160px] flex-shrink-0 md:min-w-0"
              >
                <Link
                  href={`/clubs/${club.slug || club.id}`}
                  className="group flex flex-col items-center rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-md"
                >
                  <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-charcoal/10 bg-light-grey">
                    {club.logo ? (
                      <Image
                        src={club.logo}
                        alt={club.name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-2xl">
                        🏃
                      </div>
                    )}
                  </div>
                  <h3 className="mt-3 text-center text-sm font-semibold text-charcoal line-clamp-2">
                    {club.name}
                  </h3>
                  {club.location && (
                    <p className="mt-1 text-xs text-charcoal/60">{club.location}</p>
                  )}
                </Link>
              </motion.div>
            ))}
          </div>
          <div className="mt-4 text-center sm:hidden">
            <Link href="/clubs" className="text-sm font-semibold text-charcoal underline">
              View all clubs
            </Link>
          </div>
        </motion.div>

        {/* Experts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-charcoal md:text-4xl">
                Experts
              </h2>
              <p className="mt-2 text-charcoal/70">Coaches, physios, nutritionists</p>
            </div>
            <Link
              href="/experts"
              className="hidden items-center gap-1 text-sm font-semibold text-charcoal hover:underline sm:flex"
            >
              View all
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide md:flex-wrap md:overflow-visible">
            {experts.slice(0, 6).map((expert, i) => (
              <motion.div
                key={expert.id}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="min-w-[140px] flex-shrink-0 md:min-w-0"
              >
                <Link
                  href="/experts"
                  className="group flex flex-col items-center rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-md"
                >
                  <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-charcoal/10 bg-light-grey">
                    {expert.image ? (
                      <Image
                        src={expert.image}
                        alt={expert.name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-2xl">
                        👤
                      </div>
                    )}
                  </div>
                  <h3 className="mt-3 text-center text-sm font-semibold text-charcoal line-clamp-1">
                    {expert.name}
                  </h3>
                  <p className="mt-1 text-xs text-charcoal/60 line-clamp-1">{expert.title}</p>
                </Link>
              </motion.div>
            ))}
          </div>
          <div className="mt-4 text-center sm:hidden">
            <Link href="/experts" className="text-sm font-semibold text-charcoal underline">
              View all experts
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
