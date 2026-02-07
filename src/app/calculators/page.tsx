'use client';

import { useState } from 'react';
import { FastForward, User, Flame, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { PaceCalculator } from '@/components/calculators/PaceCalculator';
import { BMICalculator } from '@/components/calculators/BMICalculator';
import { BMRCalculator } from '@/components/calculators/BMRCalculator';
import { MacroCalculator } from '@/components/calculators/MacroCalculator';
import { HeartRateCalculator } from '@/components/calculators/HeartRateCalculator';
import { Utensils, Heart } from 'lucide-react';

const CALCULATORS = [
    { id: 'pace', title: 'Running Pace', icon: FastForward, description: 'Calculate your pace, time, or distance for any run.' },
    { id: 'bmi', title: 'Body Mass Index', icon: User, description: 'Determine your BMI category based on your height and weight.' },
    { id: 'bmr', title: 'Metabolic Rate (BMR)', icon: Flame, description: 'Estimate your daily calorie needs for maintenance or weight goals.' },
    { id: 'macros', title: 'Macro Calculator', icon: Utensils, description: 'Calculate your ideal protein, carb, and fat distribution.' },
    { id: 'zones', title: 'Heart Rate Zones', icon: Heart, description: 'Identify your optimal training zones for better performance.' },
];

export default function CalculatorsPage() {
    const [activeTab, setActiveTab] = useState('pace');

    return (
        <div className="min-h-screen bg-warm-beige/30 text-charcoal">
            {/* Header */}
            <section className="relative overflow-hidden border-b border-charcoal/10 bg-white pb-12 pt-12 md:pb-20 md:pt-20">
                <div className="absolute inset-0 -z-10 bg-grid-light opacity-60" />
                <div className="mx-auto max-w-5xl px-6">
                    <Link
                        href="/"
                        className="group inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40 transition-colors hover:text-charcoal"
                    >
                        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Back to Home
                    </Link>

                    <div className="mt-10">
                        <h1 className="text-5xl font-bold tracking-tight text-charcoal sm:text-7xl">
                            Fitness <span className="font-handwriting text-primary">Calculators</span>
                        </h1>
                        <p className="mt-6 max-w-2xl text-xl text-charcoal/60">
                            Precise tools to help you measure progress and optimize your performance.
                        </p>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <section className="px-6 py-12 md:py-20">
                <div className="mx-auto max-w-5xl">
                    {/* Tabs Navigation */}
                    <div className="flex flex-wrap gap-4 mb-12">
                        {CALCULATORS.map((calc) => {
                            const Icon = calc.icon;
                            const isActive = activeTab === calc.id;
                            return (
                                <button
                                    key={calc.id}
                                    onClick={() => setActiveTab(calc.id)}
                                    className={`group flex flex-1 min-w-[200px] items-center gap-4 rounded-3xl border p-6 text-left transition-all ${isActive
                                        ? 'border-primary bg-white shadow-xl shadow-primary/5 ring-1 ring-primary'
                                        : 'border-charcoal/10 bg-white/50 hover:bg-white hover:border-charcoal/20'
                                        }`}
                                >
                                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-colors ${isActive ? 'bg-primary text-white' : 'bg-warm-beige/50 text-charcoal group-hover:bg-warm-beige'
                                        }`}>
                                        <Icon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h3 className={`font-bold transition-colors ${isActive ? 'text-charcoal' : 'text-charcoal/40'}`}>
                                            {calc.title}
                                        </h3>
                                        <p className="text-xs text-charcoal/40 mt-1 line-clamp-1">{calc.description}</p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Calculator Interface */}
                    <div className="rounded-[2.5rem] border border-charcoal/10 bg-white p-8 md:p-16 shadow-2xl shadow-charcoal/5">
                        <div className="mb-12 flex items-center gap-3">
                            <div className="h-1.5 w-8 rounded-full bg-primary" />
                            <h2 className="text-sm font-bold uppercase tracking-widest text-charcoal/40">
                                {CALCULATORS.find(c => c.id === activeTab)?.title} Calculator
                            </h2>
                        </div>

                        <div className="animate-fade-in">
                            {activeTab === 'pace' && <PaceCalculator />}
                            {activeTab === 'bmi' && <BMICalculator />}
                            {activeTab === 'bmr' && <BMRCalculator />}
                            {activeTab === 'macros' && <MacroCalculator />}
                            {activeTab === 'zones' && <HeartRateCalculator />}
                        </div>
                    </div>

                    {/* Info Section */}
                    <div className="mt-20 grid gap-12 md:grid-cols-2">
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold text-charcoal">Why use these tools?</h2>
                            <p className="text-charcoal/60 leading-relaxed">
                                Data-driven training is the hallmark of elite athletes. By accurately measuring your pace, body composition, and metabolic needs, you can tailor your nutrition and training intensity to achieve your goals faster.
                            </p>
                            <div className="flex flex-wrap gap-4">
                                <span className="rounded-full bg-warm-beige/50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-charcoal/40 ring-1 ring-charcoal/5">Pacing</span>
                                <span className="rounded-full bg-warm-beige/50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-charcoal/40 ring-1 ring-charcoal/5">Nutrition</span>
                                <span className="rounded-full bg-warm-beige/50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-charcoal/40 ring-1 ring-charcoal/5">Recovery</span>
                            </div>
                        </div>
                        <div className="rounded-3xl bg-charcoal p-10 text-white shadow-2xl">
                            <h2 className="text-2xl font-bold">Need a Training Plan?</h2>
                            <p className="mt-4 text-white/60 leading-relaxed">
                                Our expert-designed programs integrate these calculations to give you the exact miles and intensities you need.
                            </p>
                            <Link href="/training" className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 font-bold text-charcoal transition-all hover:bg-warm-beige active:scale-95">
                                View Training Plans
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
