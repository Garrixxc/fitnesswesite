'use client';

import { useState, useEffect } from 'react';
import { Timer, Ruler, FastForward, RotateCcw } from 'lucide-react';

const RACE_DISTANCES = [
    { label: '5K',             km: 5,       mi: 3.107  },
    { label: '10K',            km: 10,      mi: 6.214  },
    { label: 'Half Marathon',  km: 21.0975, mi: 13.109 },
    { label: 'Marathon',       km: 42.195,  mi: 26.219 },
];

function fmtTime(totalSecs: number): string {
    const h = Math.floor(totalSecs / 3600);
    const m = Math.floor((totalSecs % 3600) / 60);
    const s = Math.floor(totalSecs % 60);
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${m}:${String(s).padStart(2, '0')}`;
}

function fmtPace(secsPerUnit: number): string {
    const m = Math.floor(secsPerUnit / 60);
    const s = Math.floor(secsPerUnit % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
}

type ResultType =
    | { type: 'pace'; paceStr: string; raceTimes: { label: string; time: string }[] }
    | { type: 'time'; timeStr: string }
    | { type: 'distance'; dist: string; unit: string };

export function PaceCalculator() {
    const [hours, setHours]         = useState('');
    const [minutes, setMinutes]     = useState('');
    const [seconds, setSeconds]     = useState('');
    const [distance, setDistance]   = useState('');
    const [unit, setUnit]           = useState<'km' | 'mi'>('km');
    const [paceMin, setPaceMin]     = useState('');
    const [paceSec, setPaceSec]     = useState('');
    const [result, setResult]       = useState<ResultType | null>(null);

    useEffect(() => {
        const h  = parseInt(hours   || '0');
        const m  = parseInt(minutes || '0');
        const s  = parseInt(seconds || '0');
        const totalSecs = h * 3600 + m * 60 + s;

        const dist = parseFloat(distance || '0');

        const pm = parseInt(paceMin || '0');
        const ps = parseInt(paceSec || '0');
        const paceSecs = pm * 60 + ps;

        const hasTime  = totalSecs > 0;
        const hasDist  = dist > 0;
        const hasPace  = paceSecs > 0;
        const filledCount = [hasTime, hasDist, hasPace].filter(Boolean).length;

        if (filledCount < 2) { setResult(null); return; }

        if (hasTime && hasDist) {
            // Calculate pace (use time+dist even if pace is also filled)
            const pacePerUnit = totalSecs / dist;
            const raceTimes = RACE_DISTANCES.map(r => ({
                label: r.label,
                time:  fmtTime((unit === 'km' ? r.km : r.mi) * pacePerUnit),
            }));
            setResult({ type: 'pace', paceStr: fmtPace(pacePerUnit), raceTimes });
        } else if (hasPace && hasDist && !hasTime) {
            setResult({ type: 'time', timeStr: fmtTime(paceSecs * dist) });
        } else if (hasTime && hasPace && !hasDist) {
            setResult({ type: 'distance', dist: (totalSecs / paceSecs).toFixed(2), unit });
        } else {
            setResult(null);
        }
    }, [hours, minutes, seconds, distance, paceMin, paceSec, unit]);

    const reset = () => {
        setHours(''); setMinutes(''); setSeconds('');
        setDistance(''); setPaceMin(''); setPaceSec('');
        setResult(null);
    };

    const iCls = 'w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-3 py-3 text-center font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all';

    return (
        <div className="space-y-8">
            {/* Unit toggle */}
            <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-widest text-charcoal/40">Unit</span>
                <div className="flex overflow-hidden rounded-xl border border-charcoal/10">
                    {(['km', 'mi'] as const).map(u => (
                        <button key={u} onClick={() => setUnit(u)}
                            className={`px-5 py-2 text-sm font-bold transition-all ${unit === u ? 'bg-charcoal text-white' : 'bg-white text-charcoal/50 hover:bg-warm-beige/60'}`}>
                            {u.toUpperCase()}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
                {/* Time */}
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Timer className="h-4 w-4 text-primary" /> Time
                    </label>
                    <div className="flex gap-2">
                        {[
                            { val: hours,   set: setHours,   ph: 'HH', lbl: 'hrs' },
                            { val: minutes, set: setMinutes, ph: 'MM', lbl: 'min' },
                            { val: seconds, set: setSeconds, ph: 'SS', lbl: 'sec' },
                        ].map(f => (
                            <div key={f.lbl} className="flex-1">
                                <input type="number" placeholder={f.ph} min="0" value={f.val}
                                    onChange={e => f.set(e.target.value)} className={iCls} />
                                <p className="text-center text-[10px] text-charcoal/30 mt-1">{f.lbl}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Distance */}
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Ruler className="h-4 w-4 text-primary" /> Distance ({unit})
                    </label>
                    <input type="number" placeholder="e.g. 10" min="0" step="0.01" value={distance}
                        onChange={e => setDistance(e.target.value)}
                        className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" />
                    <p className="text-[10px] text-charcoal/30">in {unit}</p>
                </div>

                {/* Pace */}
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <FastForward className="h-4 w-4 text-primary" /> Pace (/{unit})
                    </label>
                    <div className="flex items-start gap-2">
                        <div className="flex-1">
                            <input type="number" placeholder="MM" min="0" value={paceMin}
                                onChange={e => setPaceMin(e.target.value)} className={iCls} />
                            <p className="text-center text-[10px] text-charcoal/30 mt-1">min</p>
                        </div>
                        <span className="pt-3 font-bold text-charcoal/20">:</span>
                        <div className="flex-1">
                            <input type="number" placeholder="SS" min="0" max="59" value={paceSec}
                                onChange={e => setPaceSec(e.target.value)} className={iCls} />
                            <p className="text-center text-[10px] text-charcoal/30 mt-1">sec</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Hint + Reset */}
            <div className="flex items-center justify-between">
                <p className="text-sm text-charcoal/40">
                    Fill any <span className="font-bold text-charcoal">two</span> fields — the third calculates instantly.
                </p>
                <button onClick={reset}
                    className="flex items-center gap-2 rounded-2xl border border-charcoal/10 bg-white px-5 py-2.5 text-sm font-bold text-charcoal transition-all hover:bg-warm-beige active:scale-95">
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
            </div>

            {/* Result card */}
            {result && (
                <div className="rounded-[2rem] bg-warm-beige/30 p-8 animate-slide-up space-y-6">
                    {result.type === 'pace' && (
                        <>
                            <div className="text-center">
                                <p className="text-xs font-bold uppercase tracking-widest text-charcoal/40">Your Pace</p>
                                <p className="mt-2 text-7xl font-bold text-charcoal tabular-nums">{result.paceStr}</p>
                                <p className="text-sm text-charcoal/40 mt-1">min / {unit}</p>
                            </div>
                            <div>
                                <p className="mb-3 text-xs font-bold uppercase tracking-widest text-charcoal/40">Predicted Race Times</p>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    {result.raceTimes.map(r => (
                                        <div key={r.label} className="rounded-2xl border border-charcoal/5 bg-white p-4 text-center shadow-sm">
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-charcoal/40">{r.label}</p>
                                            <p className="mt-1.5 text-lg font-bold text-charcoal tabular-nums">{r.time}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                    {result.type === 'time' && (
                        <div className="text-center">
                            <p className="text-xs font-bold uppercase tracking-widest text-charcoal/40">Finish Time</p>
                            <p className="mt-2 text-7xl font-bold text-charcoal tabular-nums">{result.timeStr}</p>
                        </div>
                    )}
                    {result.type === 'distance' && (
                        <div className="text-center">
                            <p className="text-xs font-bold uppercase tracking-widest text-charcoal/40">Distance Covered</p>
                            <p className="mt-2 text-7xl font-bold text-charcoal">
                                {result.dist} <span className="text-3xl text-charcoal/40">{result.unit}</span>
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
