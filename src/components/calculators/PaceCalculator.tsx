'use client';

import { useState, useEffect } from 'react';
import { Timer, Ruler, FastForward, RotateCcw } from 'lucide-react';

export function PaceCalculator() {
    const [hours, setHours] = useState('');
    const [minutes, setMinutes] = useState('');
    const [seconds, setSeconds] = useState('');
    const [distance, setDistance] = useState('');
    const [unit, setUnit] = useState('km');
    const [paceMinutes, setPaceMinutes] = useState('');
    const [paceSeconds, setPaceSeconds] = useState('');
    const [lastModified, setLastModified] = useState<'time' | 'distance' | 'pace'>('time');

    const calculate = () => {
        const h = parseInt(hours || '0');
        const m = parseInt(minutes || '0');
        const s = parseInt(seconds || '0');
        const totalSeconds = (h * 3600) + (m * 60) + s;

        const dist = parseFloat(distance || '0');

        const pm = parseInt(paceMinutes || '0');
        const ps = parseInt(paceSeconds || '0');
        const paceTotalSeconds = (pm * 60) + ps;

        // If we have Time and Distance, calculate Pace
        if (totalSeconds > 0 && dist > 0 && (lastModified === 'time' || lastModified === 'distance')) {
            const pacePerUnit = totalSeconds / dist;
            setPaceMinutes(Math.floor(pacePerUnit / 60).toString());
            setPaceSeconds(Math.floor(pacePerUnit % 60).toString().padStart(2, '0'));
        }
        // If we have Pace and Distance, calculate Time
        else if (paceTotalSeconds > 0 && dist > 0 && lastModified === 'pace') {
            const calculatedTotalSeconds = paceTotalSeconds * dist;
            setHours(Math.floor(calculatedTotalSeconds / 3600).toString() || '');
            setMinutes(Math.floor((calculatedTotalSeconds % 3600) / 60).toString() || '');
            setSeconds(Math.floor(calculatedTotalSeconds % 60).toString() || '');
        }
        // If we have Time and Pace, calculate Distance
        else if (totalSeconds > 0 && paceTotalSeconds > 0 && (lastModified === 'time' || lastModified === 'pace')) {
            const calculatedDist = totalSeconds / paceTotalSeconds;
            setDistance(calculatedDist.toFixed(2));
        }
    };

    const reset = () => {
        setHours(''); setMinutes(''); setSeconds('');
        setDistance(''); setPaceMinutes(''); setPaceSeconds('');
    };

    return (
        <div className="space-y-8">
            <div className="grid gap-6 md:grid-cols-3">
                {/* Time */}
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Timer className="h-4 w-4 text-primary" />
                        Time
                    </label>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            placeholder="HH"
                            value={hours}
                            onChange={(e) => { setHours(e.target.value); setLastModified('time'); }}
                            className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 text-center font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                        />
                        <input
                            type="number"
                            placeholder="MM"
                            value={minutes}
                            onChange={(e) => { setMinutes(e.target.value); setLastModified('time'); }}
                            className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 text-center font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                        />
                        <input
                            type="number"
                            placeholder="SS"
                            value={seconds}
                            onChange={(e) => { setSeconds(e.target.value); setLastModified('time'); }}
                            className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 text-center font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                        />
                    </div>
                </div>

                {/* Distance */}
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Ruler className="h-4 w-4 text-primary" />
                        Distance
                    </label>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            placeholder="0.00"
                            value={distance}
                            onChange={(e) => { setDistance(e.target.value); setLastModified('distance'); }}
                            className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                        />
                        <select
                            value={unit}
                            onChange={(e) => setUnit(e.target.value)}
                            className="rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary outline-none transition-all"
                        >
                            <option value="km">KM</option>
                            <option value="mi">MI</option>
                        </select>
                    </div>
                </div>

                {/* Pace */}
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <FastForward className="h-4 w-4 text-primary" />
                        Pace (per {unit})
                    </label>
                    <div className="flex items-center gap-2">
                        <input
                            type="number"
                            placeholder="MM"
                            value={paceMinutes}
                            onChange={(e) => { setPaceMinutes(e.target.value); setLastModified('pace'); }}
                            className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 text-center font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                        />
                        <span className="font-bold text-charcoal/20">:</span>
                        <input
                            type="number"
                            placeholder="SS"
                            value={paceSeconds}
                            onChange={(e) => { setPaceSeconds(e.target.value); setLastModified('pace'); }}
                            className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 text-center font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                        />
                    </div>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <button
                    onClick={calculate}
                    className="flex-1 rounded-2xl bg-charcoal py-4 font-bold text-white transition-all hover:bg-primary active:scale-95"
                >
                    Calculate
                </button>
                <button
                    onClick={reset}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-charcoal/10 bg-white px-8 py-4 font-bold text-charcoal transition-all hover:bg-warm-beige active:scale-95"
                >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                </button>
            </div>

            <div className="rounded-2xl bg-warm-beige/30 p-6 text-center">
                <p className="text-sm text-charcoal/50">
                    Tip: Enter any two values to calculate the third!
                </p>
            </div>
        </div>
    );
}
