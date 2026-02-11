import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, TrendingUp } from 'lucide-react';

export function Hero() {
    return (
        <section className="relative isolate overflow-hidden">
            {/* Background Image with Overlay */}
            <div className="absolute inset-0 -z-10">
                <Image
                    src="https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?q=80&w=2574&auto=format&fit=crop"
                    alt="Runners at marathon"
                    fill
                    priority
                    className="object-cover object-center"
                    sizes="100vw"
                />
                {/* Dark overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/95 via-[#020617]/80 to-[#020617]" />
            </div>

            {/* Gradient accents */}
            <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-radial" />

            <div className="mx-auto max-w-7xl px-6 py-24 md:py-32 lg:py-40">
                <div className="text-center">
                    {/* Badge */}
                    <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary-300 backdrop-blur-sm animate-fade-in">
                        <TrendingUp className="h-4 w-4" />
                        India&apos;s Premier Fitness Event Platform
                    </span>

                    {/* Main Headline */}
                    <h1 className="mt-8 font-heading text-5xl font-bold leading-tight tracking-tight md:text-6xl lg:text-7xl animate-slide-up">
                        Fuel Your Performance.
                        <br />
                        <span className="text-gradient-brand">
                            Every Step of the Way.
                        </span>
                    </h1>

                    {/* Subheadline */}
                    <p className="mx-auto mt-6 max-w-2xl text-lg text-[#9CA3AF] md:text-xl animate-slide-up">
                        Discover and register for running, cycling, swimming, and triathlon events across India.
                        Join thousands of athletes in their fitness journey.
                    </p>

                    {/* CTAs */}
                    <div className="mt-10 flex flex-wrap items-center justify-center gap-4 animate-slide-up">
                        <Link href="/events" className="btn-primary">
                            Browse Events
                            <ArrowRight className="h-5 w-5" />
                        </Link>

                        <Link href="/about" className="btn-outline">
                            Learn More
                        </Link>
                    </div>

                    {/* Stats */}
                    <div className="mt-20 grid grid-cols-3 gap-8 border-t border-white/10 pt-10">
                        <div className="animate-fade-in">
                            <div className="font-heading text-4xl font-bold text-primary-300 md:text-5xl">500+</div>
                            <div className="mt-2 text-sm text-[#9CA3AF]">Events Listed</div>
                        </div>
                        <div className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
                            <div className="font-heading text-4xl font-bold text-accent-300 md:text-5xl">50K+</div>
                            <div className="mt-2 text-sm text-[#9CA3AF]">Registrations</div>
                        </div>
                        <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
                            <div className="font-heading text-4xl font-bold text-primary-400 md:text-5xl">100+</div>
                            <div className="mt-2 text-sm text-[#9CA3AF]">Cities</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
