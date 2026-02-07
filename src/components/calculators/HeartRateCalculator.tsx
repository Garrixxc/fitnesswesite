'use client';

import { useState } from 'react';
import { Heart, Activity, RotateCcw, Info } from 'lucide-react';

export function HeartRateCalculator() {
    const [age, setAge] = useState('');
    const [restingHR, setRestingHR] = useState('');
    const [result, setResult] = useState<{
        maxHR: number;
        zones: { name: string; range: string; intensity: string; color: string }[];
    } | null>(null);

    const calculate = () => {
        const a = parseFloat(age);
        const rhr = parseFloat(restingHR) || 0;

        if (a > 0) {
            // Karvonen Formula: Target Heart Rate = ((Max HR − Resting HR) × %Intensity) + Resting HR
            // Using 220 - age for simple Max HR estimation
            const maxHR = 220 - a;
            const hrReserve = maxHR - rhr;

            const zones = [
                {
                    name: 'Zone 1: Warm Up',
                    range: `${Math.round(hrReserve * 0.5 + rhr)} - ${Math.round(hrReserve * 0.6 + rhr)} bpm`,
                    intensity: '50-60%',
                    color: 'bg-blue-500',
                },
                {
                    name: 'Zone 2: Fat Burn',
                    range: `${Math.round(hrReserve * 0.6 + rhr)} - ${Math.round(hrReserve * 0.7 + rhr)} bpm`,
                    intensity: '60-70%',
                    color: 'bg-green-500',
                },
                {
                    name: 'Zone 3: Aerobic',
                    range: `${Math.round(hrReserve * 0.7 + rhr)} - ${Math.round(hrReserve * 0.8 + rhr)} bpm`,
                    intensity: '70-80%',
                    color: 'bg-yellow-500',
                },
                {
                    name: 'Zone 4: Anaerobic',
                    range: `${Math.round(hrReserve * 0.8 + rhr)} - ${Math.round(hrReserve * 0.9 + rhr)} bpm`,
                    intensity: '80-90%',
                    color: 'bg-orange-500',
                },
                {
                    name: 'Zone 5: Red Line',
                    range: `${Math.round(hrReserve * 0.9 + rhr)} - ${maxHR} bpm`,
                    intensity: '90-100%',
                    color: 'bg-red-500',
                },
            ];

            setResult({ maxHR, zones });
        }
    };

    const reset = () => {
        setAge('');
        setRestingHR('');
        setResult(null);
    };

    return (
        <div className="space-y-8">
            <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Activity className="h-4 w-4 text-primary" />
                        Age
                    </label>
                    <input
                        type="number"
                        placeholder="25"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary outline-none transition-all"
                    />
                </div>
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Heart className="h-4 w-4 text-primary" />
                        Resting Heart Rate (Optional)
                    </label>
                    <input
                        type="number"
                        placeholder="60"
                        value={restingHR}
                        onChange={(e) => setRestingHR(e.target.value)}
                        className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary outline-none transition-all"
                    />
                    <p className="text-[10px] text-charcoal/40 italic flex gap-1 items-start">
                        <Info className="h-3 w-3 mt-0.5 shrink-0" />
                        Entering resting HR allows using the Karvonen formula for more accurate zones.
                    </p>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <button
                    onClick={calculate}
                    className="flex-1 rounded-2xl bg-charcoal py-4 font-bold text-white transition-all hover:bg-primary active:scale-95"
                >
                    Calculate Zones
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
                        <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Estimated Max Heart Rate</h3>
                        <div className="mt-4 text-6xl font-bold text-charcoal">{result.maxHR}</div>
                        <p className="text-sm font-medium text-charcoal/40 mt-2">Beats Per Minute (BPM)</p>
                    </div>

                    <div className="space-y-3">
                        {result.zones.map((zone, i) => (
                            <div key={i} className="flex items-center gap-4 rounded-2xl bg-white p-4 border border-charcoal/5 shadow-sm">
                                <div className={`h-12 w-1.5 rounded-full ${zone.color}`} />
                                <div className="flex-1">
                                    <div className="text-xs font-bold uppercase tracking-widest text-charcoal/40">{zone.name}</div>
                                    <div className="text-lg font-bold text-charcoal">{zone.range}</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-bold text-primary">{zone.intensity}</div>
                                    <div className="text-[10px] text-charcoal/30 font-medium">Intensity</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <p className="text-[11px] text-charcoal/50 leading-relaxed text-center italic max-w-sm mx-auto">
                        *Training zones are estimates. For competitive athletes, we recommend VO2 Max testing for precise measurements.
                    </p>
                </div>
            )}
        </div>
    );
}
