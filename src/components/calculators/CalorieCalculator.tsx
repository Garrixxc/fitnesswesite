'use client';

import { useState } from 'react';
import { Flame, Timer, Ruler, Activity } from 'lucide-react';

const MET_VALUES = {
    running_slow: 8.3,
    running_moderate: 9.8,
    running_fast: 11.5,
    cycling_moderate: 8.0,
    cycling_fast: 10.0,
    swimming: 7.0,
    walking: 3.5,
    weightlifting: 5.0,
};

export function CalorieCalculator() {
    const [weight, setWeight] = useState('');
    const [duration, setDuration] = useState('');
    const [activity, setActivity] = useState('running_moderate');
    const [result, setResult] = useState<number | null>(null);

    const calculate = () => {
        const w = parseFloat(weight);
        const d = parseFloat(duration);
        const met = MET_VALUES[activity as keyof typeof MET_VALUES];

        if (w > 0 && d > 0) {
            // Formula: Calories = MET * weight (kg) * (duration (min) / 60)
            const calories = met * w * (d / 60);
            setResult(calories);
        }
    };

    const reset = () => {
        setWeight('');
        setDuration('');
        setResult(null);
    };

    return (
        <div className="space-y-8">
            <div className="grid gap-6 md:grid-cols-3">
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Activity className="h-4 w-4 text-primary" />
                        Activity
                    </label>
                    <select
                        value={activity}
                        onChange={(e) => setActivity(e.target.value)}
                        className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary outline-none transition-all"
                    >
                        <option value="running_slow">Running (8 km/h)</option>
                        <option value="running_moderate">Running (10 km/h)</option>
                        <option value="running_fast">Running (12 km/h)</option>
                        <option value="cycling_moderate">Cycling (Moderate)</option>
                        <option value="cycling_fast">Cycling (Fast)</option>
                        <option value="swimming">Swimming (Laps)</option>
                        <option value="walking">Brisk Walking</option>
                        <option value="weightlifting">Weightlifting</option>
                    </select>
                </div>
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Ruler className="h-4 w-4 text-primary" />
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
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Timer className="h-4 w-4 text-primary" />
                        Duration (min)
                    </label>
                    <input
                        type="number"
                        placeholder="60"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    />
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <button
                    onClick={calculate}
                    className="flex-1 rounded-2xl bg-charcoal py-4 font-bold text-white transition-all hover:bg-primary active:scale-95"
                >
                    Calculate Calories
                </button>
                <button
                    onClick={reset}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-charcoal/10 bg-white px-8 py-4 font-bold text-charcoal transition-all hover:bg-warm-beige active:scale-95"
                >
                    <RotateCcw className="h-4 w-4 hidden" />
                    Reset
                </button>
            </div>

            {result && (
                <div className="animate-fade-in rounded-[2.5rem] bg-charcoal p-8 text-center text-white shadow-2xl">
                    <div className="flex justify-center mb-4">
                        <Flame className="h-8 w-8 text-primary animate-pulse" />
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-white/40">Estimated Burn</h3>
                    <div className="mt-2 text-6xl font-black text-primary">
                        {Math.round(result)}<span className="text-2xl text-white ml-2">kcal</span>
                    </div>
                    <p className="mt-4 text-sm text-white/40">
                        Burned during {duration} minutes of {activity.replace('_', ' ')}
                    </p>
                </div>
            )}
        </div>
    );
}

// Fixed missing import in write_to_file call
import { RotateCcw } from 'lucide-react';
