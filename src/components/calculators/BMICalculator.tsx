'use client';

import { useState } from 'react';
import { User, Activity, RotateCcw } from 'lucide-react';

export function BMICalculator() {
    const [height, setHeight] = useState('');
    const [weight, setWeight] = useState('');
    const [bmi, setBmi] = useState<number | null>(null);

    const calculate = () => {
        const h = parseFloat(height) / 100;
        const w = parseFloat(weight);
        if (h > 0 && w > 0) {
            const value = w / (h * h);
            setBmi(value);
        }
    };

    const reset = () => {
        setHeight('');
        setWeight('');
        setBmi(null);
    };

    const getCategory = (val: number) => {
        if (val < 18.5) return { label: 'Underweight', color: 'text-blue-500' };
        if (val < 25) return { label: 'Normal Weight', color: 'text-green-500' };
        if (val < 30) return { label: 'Overweight', color: 'text-orange-500' };
        return { label: 'Obese', color: 'text-red-500' };
    };

    return (
        <div className="space-y-8">
            <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Activity className="h-4 w-4 text-primary" />
                        Height (cm)
                    </label>
                    <input
                        type="number"
                        placeholder="175"
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    />
                </div>
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <User className="h-4 w-4 text-primary" />
                        Weight (kg)
                    </label>
                    <input
                        type="number"
                        placeholder="70"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    />
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <button
                    onClick={calculate}
                    className="flex-1 rounded-2xl bg-charcoal py-4 font-bold text-white transition-all hover:bg-primary active:scale-95"
                >
                    Calculate BMI
                </button>
                <button
                    onClick={reset}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-charcoal/10 bg-white px-8 py-4 font-bold text-charcoal transition-all hover:bg-warm-beige active:scale-95"
                >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                </button>
            </div>

            {bmi !== null && (
                <div className="rounded-[2rem] bg-warm-beige/30 p-10 text-center animate-fade-in">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Your BMI Result</h3>
                    <div className="mt-4 text-6xl font-bold text-charcoal">{bmi.toFixed(1)}</div>
                    <div className={`mt-4 text-xl font-bold ${getCategory(bmi).color}`}>
                        {getCategory(bmi).label}
                    </div>
                    <p className="mt-6 text-sm text-charcoal/50 leading-relaxed max-w-sm mx-auto">
                        Body Mass Index (BMI) is a measure of body fat based on height and weight that applies to adult men and women.
                    </p>
                </div>
            )}
        </div>
    );
}
