'use client';

import { useState } from 'react';
import { Flame, RotateCcw } from 'lucide-react';

export function MacroCalculator() {
    const [tdee, setTdee] = useState('');
    const [goal, setGoal] = useState<'lose' | 'maintain' | 'gain'>('maintain');
    const [ratio, setRatio] = useState<'balanced' | 'low-carb' | 'high-protein'>('balanced');
    const [result, setResult] = useState<{
        calories: number;
        protein: number;
        carbs: number;
        fats: number;
    } | null>(null);

    const calculate = () => {
        const calories = parseFloat(tdee);
        if (!calories || calories <= 0) return;

        let targetCalories = calories;
        if (goal === 'lose') targetCalories -= 500;
        if (goal === 'gain') targetCalories += 500;

        let pRatio = 0.3, cRatio = 0.4, fRatio = 0.3;

        if (ratio === 'low-carb') {
            pRatio = 0.4; cRatio = 0.2; fRatio = 0.4;
        } else if (ratio === 'high-protein') {
            pRatio = 0.5; cRatio = 0.25; fRatio = 0.25;
        }

        setResult({
            calories: targetCalories,
            protein: (targetCalories * pRatio) / 4,
            carbs: (targetCalories * cRatio) / 4,
            fats: (targetCalories * fRatio) / 9,
        });
    };

    const reset = () => {
        setTdee('');
        setGoal('maintain');
        setRatio('balanced');
        setResult(null);
    };

    return (
        <div className="space-y-8">
            <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-3 sm:col-span-2">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Flame className="h-4 w-4 text-primary" />
                        Daily TDEE (Maintenance Calories)
                    </label>
                    <input
                        type="number"
                        placeholder="2500"
                        value={tdee}
                        onChange={(e) => setTdee(e.target.value)}
                        className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary outline-none transition-all"
                    />
                    <p className="text-xs text-charcoal/40 italic">Use the Metabolic Rate calculator if you don&apos;t know your TDEE.</p>
                </div>

                <div className="space-y-3">
                    <label className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Fitness Goal</label>
                    <div className="flex flex-col gap-2">
                        {(['lose', 'maintain', 'gain'] as const).map((g) => (
                            <button
                                key={g}
                                onClick={() => setGoal(g)}
                                className={`rounded-xl py-3 px-4 font-bold text-left transition-all ${goal === g ? 'bg-charcoal text-white shadow-lg' : 'bg-warm-beige/50 text-charcoal hover:bg-warm-beige'}`}
                            >
                                {g.charAt(0).toUpperCase() + g.slice(1)} {g === 'lose' ? '(Weight Loss)' : g === 'gain' ? '(Muscle Gain)' : '(Maintenance)'}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-3">
                    <label className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Macro Split</label>
                    <div className="flex flex-col gap-2">
                        {[
                            { id: 'balanced', label: 'Balanced (30/40/30)' },
                            { id: 'low-carb', label: 'Low Carb (40/20/40)' },
                            { id: 'high-protein', label: 'High Protein (50/25/25)' }
                        ].map((r) => (
                            <button
                                key={r.id}
                                onClick={() => setRatio(r.id as 'balanced' | 'low-carb' | 'high-protein')}
                                className={`rounded-xl py-3 px-4 font-bold text-left transition-all ${ratio === r.id ? 'bg-charcoal text-white shadow-lg' : 'bg-warm-beige/50 text-charcoal hover:bg-warm-beige'}`}
                            >
                                {r.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <button
                    onClick={calculate}
                    className="flex-1 rounded-2xl bg-charcoal py-4 font-bold text-white transition-all hover:bg-primary active:scale-95"
                >
                    Calculate Macros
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
                <div className="rounded-[2rem] bg-warm-beige/30 p-10 animate-fade-in space-y-8">
                    <div className="text-center">
                        <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Target Daily Intake</h3>
                        <div className="mt-4 text-6xl font-bold text-primary">{Math.round(result.calories)}</div>
                        <p className="text-sm font-medium text-charcoal/40 mt-2">Calories/Day</p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl border border-charcoal/5 bg-white p-6 text-center shadow-sm">
                            <div className="text-xs font-bold uppercase tracking-widest text-charcoal/40 mb-2">Protein</div>
                            <div className="text-2xl font-bold text-charcoal">{Math.round(result.protein)}g</div>
                            <div className="text-[10px] text-charcoal/30 mt-1">{result.protein * 4} kcal</div>
                        </div>
                        <div className="rounded-2xl border border-charcoal/5 bg-white p-6 text-center shadow-sm">
                            <div className="text-xs font-bold uppercase tracking-widest text-charcoal/40 mb-2">Carbs</div>
                            <div className="text-2xl font-bold text-charcoal">{Math.round(result.carbs)}g</div>
                            <div className="text-[10px] text-charcoal/30 mt-1">{result.carbs * 4} kcal</div>
                        </div>
                        <div className="rounded-2xl border border-charcoal/5 bg-white p-6 text-center shadow-sm">
                            <div className="text-xs font-bold uppercase tracking-widest text-charcoal/40 mb-2">Fats</div>
                            <div className="text-2xl font-bold text-charcoal">{Math.round(result.fats)}g</div>
                            <div className="text-[10px] text-charcoal/30 mt-1">{Math.round(result.fats * 9)} kcal</div>
                        </div>
                    </div>

                    <p className="text-xs text-charcoal/50 text-center italic">
                        *Calculated using standard caloric values: Protein 4cal/g, Carbs 4cal/g, Fat 9cal/g.
                    </p>
                </div>
            )}
        </div>
    );
}
