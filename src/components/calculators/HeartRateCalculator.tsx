'use client';

import { useState, useEffect } from 'react';
import { Heart, Activity, Info } from 'lucide-react';

interface Zone {
    name:    string;
    short:   string;
    lo:      number;
    hi:      number;
    pctLo:   number;
    pctHi:   number;
    color:   string;
    barColor: string;
    trains:  string;
}

const ZONE_DEFS = [
    { name: 'Zone 1 — Recovery',           short: 'Z1', pctLo: 0.50, pctHi: 0.60, color: '#60A5FA', trains: 'Active recovery, warm-up & cool-down. Very easy conversational pace.' },
    { name: 'Zone 2 — Endurance',          short: 'Z2', pctLo: 0.60, pctHi: 0.70, color: '#34D399', trains: 'Aerobic base building, fat burning, improves cardiovascular efficiency.' },
    { name: 'Zone 3 — Aerobic',            short: 'Z3', pctLo: 0.70, pctHi: 0.80, color: '#FCD34D', trains: 'Sustained effort, improves aerobic capacity and race-pace fitness.' },
    { name: 'Zone 4 — Threshold',          short: 'Z4', pctLo: 0.80, pctHi: 0.90, color: '#FB923C', trains: 'Raises lactate threshold. Hard but sustainable for 20–40 min intervals.' },
    { name: 'Zone 5 — Max Effort',         short: 'Z5', pctLo: 0.90, pctHi: 1.00, color: '#F87171', trains: 'Sprints, VO₂ max intervals, neuromuscular power. Short high-intensity bursts.' },
];

export function HeartRateCalculator() {
    const [age, setAge]           = useState('');
    const [restHR, setRestHR]     = useState('');
    const [zones, setZones]       = useState<Zone[] | null>(null);
    const [maxHR, setMaxHR]       = useState<number | null>(null);

    useEffect(() => {
        const a   = parseFloat(age || '0');
        const rhr = parseFloat(restHR || '0');

        if (a < 5 || a > 120) { setZones(null); setMaxHR(null); return; }

        const mhr       = 220 - a;
        const hrReserve = rhr > 0 ? mhr - rhr : mhr; // Karvonen if resting HR given

        const computed: Zone[] = ZONE_DEFS.map(z => {
            const lo = rhr > 0
                ? Math.round(hrReserve * z.pctLo + rhr)   // Karvonen
                : Math.round(mhr * z.pctLo);               // % of MHR
            const hi = z.pctHi === 1.00
                ? mhr
                : rhr > 0
                    ? Math.round(hrReserve * z.pctHi + rhr)
                    : Math.round(mhr * z.pctHi);

            return { ...z, lo, hi, barColor: z.color };
        });

        setMaxHR(mhr);
        setZones(computed);
    }, [age, restHR]);

    return (
        <div className="space-y-8">
            <div className="grid gap-6 sm:grid-cols-2">
                {/* Age */}
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Activity className="h-4 w-4 text-primary" /> Age
                    </label>
                    <input type="number" placeholder="28" min="5" max="120" value={age}
                        onChange={e => setAge(e.target.value)}
                        className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" />
                </div>

                {/* Resting HR */}
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Heart className="h-4 w-4 text-primary" /> Resting Heart Rate
                        <span className="ml-1 rounded-full bg-warm-beige px-2 py-0.5 text-[10px] font-bold uppercase text-charcoal/40">Optional</span>
                    </label>
                    <input type="number" placeholder="60 bpm" min="30" max="120" value={restHR}
                        onChange={e => setRestHR(e.target.value)}
                        className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" />
                    <p className="flex items-start gap-1.5 text-[11px] text-charcoal/40">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        Adding resting HR uses the Karvonen formula for more precise zone targets.
                    </p>
                </div>
            </div>

            {/* Result */}
            {zones && maxHR ? (
                <div className="rounded-[2rem] bg-warm-beige/30 p-8 animate-slide-up space-y-6">
                    {/* Max HR headline */}
                    <div className="flex items-end justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-charcoal/40">Max Heart Rate (220 − age)</p>
                            <p className="mt-1 text-6xl font-bold text-charcoal tabular-nums">{maxHR} <span className="text-xl text-charcoal/40">bpm</span></p>
                        </div>
                        {parseFloat(restHR) > 0 && (
                            <div className="text-right">
                                <p className="text-xs font-bold uppercase tracking-widest text-charcoal/40">Resting HR</p>
                                <p className="mt-1 text-2xl font-bold text-charcoal tabular-nums">{restHR} <span className="text-sm text-charcoal/40">bpm</span></p>
                            </div>
                        )}
                    </div>

                    {/* Colour spectrum bar */}
                    <div className="space-y-1.5">
                        <p className="text-xs font-bold uppercase tracking-widest text-charcoal/40">Training Zones</p>
                        <div className="flex h-5 w-full overflow-hidden rounded-full">
                            {zones.map(z => (
                                <div key={z.short} className="flex-1" style={{ backgroundColor: z.barColor }} />
                            ))}
                        </div>
                        <div className="flex">
                            {zones.map(z => (
                                <div key={z.short} className="flex-1 text-center text-[9px] font-bold text-charcoal/40 pt-0.5">{z.short}</div>
                            ))}
                        </div>
                    </div>

                    {/* Zone cards */}
                    <div className="space-y-2.5">
                        {zones.map((z, i) => (
                            <div key={i} className="flex gap-4 rounded-2xl border border-charcoal/5 bg-white p-4 shadow-sm">
                                {/* Colour bar */}
                                <div className="w-1.5 shrink-0 rounded-full" style={{ backgroundColor: z.barColor }} />
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                                        <p className="text-sm font-bold text-charcoal">{z.name}</p>
                                        <p className="text-xs text-charcoal/40">{z.pctLo * 100}–{z.pctHi * 100}%</p>
                                    </div>
                                    <p className="mt-0.5 text-xs leading-relaxed text-charcoal/50">{z.trains}</p>
                                </div>
                                <div className="shrink-0 text-right">
                                    <p className="text-lg font-bold tabular-nums text-charcoal">{z.lo}–{z.hi}</p>
                                    <p className="text-[10px] text-charcoal/40">bpm</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <p className="text-center text-[11px] italic text-charcoal/40">
                        * Zones are estimates. For precision, consider a VO₂ max test or lactate threshold test.
                    </p>
                </div>
            ) : (
                <p className="text-center text-sm text-charcoal/40">Enter your age to calculate your heart rate zones.</p>
            )}
        </div>
    );
}
