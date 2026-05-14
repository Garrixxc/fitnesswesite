'use client';

import { motion, useInView } from 'framer-motion';
import { Search, Users, TrendingUp, Sparkles, Smartphone, Heart, Target } from 'lucide-react';
import { useRef } from 'react';
import { LottieAnimation } from '@/components/athletecult/LottieAnimation';
import aboutData from '../../../public/animations/about.json';
import fistbumpData from '../../../public/animations/fistbump.json';

export default function AboutClient() {
    const valuesRef = useRef(null);
    const valuesInView = useInView(valuesRef, { once: true, margin: '-100px' });

    return (
        <main className="min-h-screen bg-white">
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-white px-6 py-20 md:py-32">
                <div className="mx-auto max-w-7xl">
                    <div className="grid items-center gap-12 md:grid-cols-2">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                        >
                            <h1 className="text-5xl font-bold leading-tight tracking-tight text-charcoal md:text-6xl lg:text-7xl">
                                Fueling Every Athlete's Journey
                            </h1>
                            <p className="mt-6 font-handwriting text-3xl text-charcoal/70 md:text-4xl">
                                Because movement deserves a home.
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
                            className="flex justify-center"
                        >
                            <div className="w-full max-w-md">
                                <LottieAnimation
                                    animationData={aboutData as object}
                                    className="h-auto w-full"
                                    fallback={<div className="flex aspect-square w-full items-center justify-center rounded-full bg-warm-beige/30 text-6xl">🔥</div>}
                                />
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Our Story Section */}
            <section className="px-6 py-20 md:py-24">
                <div className="mx-auto max-w-4xl">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className="rounded-3xl bg-[#F2EDE6] p-8 md:p-12 lg:p-16"
                    >
                        <h2 className="mb-8 text-4xl font-bold text-charcoal md:text-5xl">
                            Our Story
                        </h2>

                        <div className="space-y-6 text-lg leading-relaxed text-charcoal/80 md:text-xl">
                            <p>
                                AthleteCult was born from a{' '}
                                <span className="font-handwriting text-2xl font-semibold text-charcoal">
                                    passion
                                </span>{' '}
                                for movement, endurance sports, and building communities. We saw runners searching through endless websites, cyclists missing race deadlines, and triathletes struggling to find their next challenge.
                            </p>

                            <p>
                                The founder wanted a single place where runners, cyclists, triathletes, and everyday fitness lovers can discover events, experts, and inspiration, all in one beautiful, simple platform.
                            </p>

                            <p>
                                Our mission is to bring together India's growing sports culture while staying clean, simple, and athlete-first. We believe in the power of{' '}
                                <span className="font-handwriting text-2xl font-semibold text-charcoal">
                                    community
                                </span>
                                , the beauty of consistent{' '}
                                <span className="font-handwriting text-2xl font-semibold text-charcoal">
                                    movement
                                </span>
                                , and the joy of crossing finish lines together.
                            </p>

                            <p>
                                Whether you're training for your first 5K or your tenth Ironman, AthleteCult is here to fuel your journey. Every step, every pedal, every stroke of the way.
                            </p>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Our Purpose Section */}
            <section className="px-6 py-20 md:py-24">
                <div className="mx-auto max-w-6xl">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-16 text-center text-4xl font-bold text-charcoal md:text-5xl"
                    >
                        Our Purpose
                    </motion.h2>

                    <div className="grid gap-8 md:grid-cols-3">
                        {[
                            {
                                icon: Search,
                                title: 'Discover',
                                description: 'Find events, experts, and motivation effortlessly.',
                            },
                            {
                                icon: Users,
                                title: 'Connect',
                                description: 'Bring athletes, coaches, and communities together.',
                            },
                            {
                                icon: TrendingUp,
                                title: 'Grow',
                                description: 'Improve performance, stay consistent, and track progress.',
                            },
                        ].map((item, index) => (
                            <motion.div
                                key={item.title}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: index * 0.1 }}
                                whileHover={{ y: -8, transition: { duration: 0.2 } }}
                                className="group rounded-2xl border border-charcoal/10 bg-white p-8 shadow-sm transition-shadow duration-300 hover:shadow-lg"
                            >
                                <div className="mb-6 inline-flex rounded-xl bg-[#F5F5F5] p-4 transition-colors duration-300 group-hover:bg-[#4CC7B0]/10">
                                    <item.icon className="h-8 w-8 text-charcoal transition-colors duration-300 group-hover:text-[#4CC7B0]" strokeWidth={1.5} />
                                </div>
                                <h3 className="mb-3 text-2xl font-bold text-charcoal">
                                    {item.title}
                                </h3>
                                <p className="text-lg leading-relaxed text-charcoal/70">
                                    {item.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* What Makes Us Different */}
            <section className="bg-[#F5F5F5] px-6 py-20 md:py-24">
                <div className="mx-auto max-w-6xl">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-16 text-center text-4xl font-bold text-charcoal md:text-5xl"
                    >
                        What Makes Us Different
                    </motion.h2>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        {[
                            {
                                icon: Sparkles,
                                title: 'Aesthetic-First Design',
                                description: 'Not like other cluttered sports platforms',
                            },
                            {
                                icon: Search,
                                title: 'Event Discovery Made Simple',
                                description: 'Filter by city, sport, type, and distance',
                            },
                            {
                                icon: Heart,
                                title: 'Athlete-Focused Community',
                                description: 'We promote expert voices and real stories',
                            },
                            {
                                icon: Smartphone,
                                title: 'Built for Mobile',
                                description: 'Smooth, responsive interface everywhere',
                            },
                        ].map((item, index) => (
                            <motion.div
                                key={item.title}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: index * 0.08 }}
                                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                                className="rounded-2xl bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-md"
                            >
                                <div className="mb-4 inline-flex rounded-lg bg-[#4CC7B0]/10 p-3">
                                    <item.icon className="h-6 w-6 text-[#4CC7B0]" strokeWidth={1.5} />
                                </div>
                                <h3 className="mb-2 text-lg font-bold text-charcoal">
                                    {item.title}
                                </h3>
                                <p className="text-sm leading-relaxed text-charcoal/70">
                                    {item.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Our Values */}
            <section ref={valuesRef} className="px-6 py-20 md:py-24">
                <div className="mx-auto max-w-4xl">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-16 text-center text-4xl font-bold text-charcoal md:text-5xl"
                    >
                        Our Values
                    </motion.h2>

                    <div className="space-y-8">
                        {[
                            {
                                title: 'Consistency',
                                highlight: 'Consistency',
                                description: 'small steps every day',
                            },
                            {
                                title: 'Community',
                                highlight: 'Community',
                                description: 'we rise together',
                            },
                            {
                                title: 'Challenge',
                                highlight: 'Challenge',
                                description: 'push your limits',
                            },
                            {
                                title: 'Passion',
                                highlight: 'Passion',
                                description: 'movement makes life better',
                            },
                        ].map((value, index) => (
                            <motion.div
                                key={value.title}
                                initial={{ opacity: 0, x: -30 }}
                                animate={valuesInView ? { opacity: 1, x: 0 } : {}}
                                transition={{ duration: 0.6, delay: index * 0.15 }}
                                className="border-l-4 border-[#4CC7B0] pl-6"
                            >
                                <h3 className="mb-2 text-3xl font-bold text-charcoal md:text-4xl">
                                    <span className="font-handwriting text-4xl text-[#4CC7B0] md:text-5xl">
                                        {value.highlight}
                                    </span>{' '}
                                    <span className="text-charcoal/40">·</span>{' '}
                                    <span className="text-2xl font-normal text-charcoal/70 md:text-3xl">
                                        {value.description}
                                    </span>
                                </h3>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Lottie Highlight Section */}
            <section className="bg-[#F2EDE6] px-6 py-20 md:py-24">
                <div className="mx-auto max-w-4xl">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className="flex flex-col items-center gap-8 text-center md:flex-row md:gap-12 md:text-left"
                    >
                        <div className="flex-shrink-0">
                            <LottieAnimation
                                animationData={fistbumpData as object}
                                className="h-48 w-48 md:h-60 md:w-60"
                                fallback={<div className="flex h-48 w-48 items-center justify-center rounded-full bg-warm-beige/30 text-6xl md:h-60 md:w-60">👊</div>}
                            />
                        </div>
                        <div>
                            <p className="text-3xl font-bold leading-tight text-charcoal md:text-4xl lg:text-5xl">
                                Made for athletes who show up,{' '}
                                <span className="font-handwriting text-[#4CC7B0]">
                                    every single day.
                                </span>
                            </p>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Founder Note */}
            <section className="px-6 py-20 md:py-24">
                <div className="mx-auto max-w-3xl">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className="rounded-3xl bg-[#F2EDE6] p-8 md:p-12"
                    >
                        <div className="mb-4 flex items-center gap-3">
                            <Target className="h-6 w-6 text-[#4CC7B0]" strokeWidth={1.5} />
                            <h3 className="text-xl font-bold text-charcoal">A Note from the Founder</h3>
                        </div>
                        <p className="text-lg leading-relaxed text-charcoal/80 md:text-xl">
                            &ldquo;AthleteCult was created to bring all athletes, from beginners to elite, onto one clean, beautiful platform where passion meets purpose. Every feature, every design choice, every line of code is built with one question in mind: Does this help athletes move forward?&rdquo;
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Footer Block */}
            <section className="border-t border-charcoal/10 bg-white px-6 py-12">
                <div className="mx-auto max-w-6xl">
                    <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
                        <div className="flex flex-wrap justify-center gap-6 text-sm font-medium text-charcoal/70">
                            <a href="/about" className="transition-colors hover:text-charcoal">
                                About
                            </a>
                            <a href="/contact" className="transition-colors hover:text-charcoal">
                                Contact
                            </a>
                            <a href="/terms" className="transition-colors hover:text-charcoal">
                                Terms
                            </a>
                        </div>
                        <p className="text-sm text-charcoal/50">
                            © {new Date().getFullYear()} AthleteCult
                        </p>
                    </div>
                </div>
            </section>
        </main>
    );
}
