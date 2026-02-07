'use client';

import { useState } from 'react';
import { Dumbbell, RotateCcw, TrendingUp } from 'lucide-react';

export function OneRepMaxCalculator() {
    const [weight, setWeight] = useState('');
    const [reps, setReps] = useState('');
    const [result, setResult] = useState<number | null>(null);

    const calculate = () => {
        const w = parseFloat(weight);
        const r = parseInt(reps);

        if (w > 0 && r > 0) {
            // Epley Formula: 1RM = w * (1 + r / 30)
            const oneRM = w * (1 + r / 30);
            setResult(oneRM);
        }
    };

    const reset = () => {
        setWeight('');
        setReps('');
        setResult(null);
    };

    const percentages = [95, 90, 85, 80, 75, 70, 65, 60];

    return (
        <div className="space-y-8">
            <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Dumbbell className="h-4 w-4 text-primary" />
                        Weight Lifted (kg)
                    </label>
                    <input
                        type="number"
                        placeholder="e.g. 100"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    />
                </div>
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <RotateCcw className="h-4 w-4 text-primary" />
                        Repetitions
                    </label>
                    <input
                        type="number"
                        placeholder="e.g. 5"
                        value={reps}
                        onChange={(e) => setReps(e.target.value)}
                        className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    />
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <button
                    onClick={calculate}
                    className="flex-1 rounded-2xl bg-charcoal py-4 font-bold text-white transition-all hover:bg-primary active:scale-95"
                >
                    Calculate 1RM
                </button>
                <button
                    onClick={reset}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-charcoal/10 bg-white px-8 py-4 font-bold text-charcoal transition-all hover:bg-warm-beige active:scale-95"
                >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                </button>
            </div>

            {result && (
                <div className="animate-fade-in space-y-6">
                    <div className="rounded-[2.5rem] bg-charcoal p-8 text-center text-white shadow-2xl">
                        <div className="flex justify-center mb-4">
                            <TrendingUp className="h-8 w-8 text-primary" />
                        </div>
                        <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-white/40">Estimated 1RM</h3>
                        <div className="mt-2 text-6xl font-black text-primary">
                            {Math.round(result)}<span className="text-2xl text-white ml-1">kg</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {percentages.map((pct) => (
                            <div key={pct} className="rounded-2xl border border-charcoal/5 bg-white p-4 text-center">
                                <div className="text-xs font-bold text-charcoal/30 uppercase">{pct}%</div>
                                <div className="mt-1 text-xl font-bold text-charcoal">
                                    {Math.round(result * (pct / 100))}kg
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
