'use client';

import { useState, useEffect } from 'react';
import { User, Activity, Flame, Info } from 'lucide-react';

type Sex         = 'male' | 'female';
type HeightUnit  = 'cm' | 'ft';
type WeightUnit  = 'kg' | 'lbs';

const ACTIVITY_LEVELS = [
    { label: 'Sedentary',        detail: 'No exercise',          multiplier: 1.2   },
    { label: 'Lightly Active',   detail: '1–3 days / week',      multiplier: 1.375 },
    { label: 'Moderately Active', detail: '3–5 days / week',     multiplier: 1.55  },
    { label: 'Very Active',      detail: '6–7 days / week',      multiplier: 1.725 },
    { label: 'Extra Active',     detail: '2× training or physical job', multiplier: 1.9 },
];

const GOALS = [
    { label: 'Maintain',       detail: 'Stay at current weight', delta: 0,     color: 'text-primary',     bg: 'bg-primary/10'   },
    { label: 'Lose 0.5 kg/wk', detail: '−550 kcal deficit',     delta: -550,  color: 'text-amber-500',   bg: 'bg-amber-50'     },
    { label: 'Lose 1 kg/wk',   detail: '−1,100 kcal deficit',   delta: -1100, color: 'text-red-500',     bg: 'bg-red-50'       },
    { label: 'Gain 0.5 kg/wk', detail: '+550 kcal surplus',      delta: +550,  color: 'text-emerald-500', bg: 'bg-emerald-50'   },
];

export function BMRCalculator() {
    const [sex, setSex]               = useState<Sex>('male');
    const [age, setAge]               = useState('');
    const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm');
    const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg');
    const [heightCm, setHeightCm]     = useState('');
    const [heightFt, setHeightFt]     = useState('');
    const [heightIn, setHeightIn]     = useState('');
    const [weight, setWeight]         = useState('');
    const [activityIdx, setActivityIdx] = useState(0);

    const [result, setResult] = useState<{ bmr: number; tdee: number } | null>(null);

    useEffect(() => {
        let heightCmVal = 0;
        if (heightUnit === 'cm') {
            heightCmVal = parseFloat(heightCm || '0');
        } else {
            const ft  = parseFloat(heightFt || '0');
            const ins = parseFloat(heightIn || '0');
            heightCmVal = (ft * 12 + ins) * 2.54;
        }

        let weightKg = parseFloat(weight || '0');
        if (weightUnit === 'lbs') weightKg = weightKg * 0.453592;

        const a = parseFloat(age || '0');

        if (weightKg > 0 && heightCmVal > 0 && a > 0) {
            // Mifflin-St Jeor
            const bmr = sex === 'male'
                ? 10 * weightKg + 6.25 * heightCmVal - 5 * a + 5
                : 10 * weightKg + 6.25 * heightCmVal - 5 * a - 161;
            const tdee = bmr * ACTIVITY_LEVELS[activityIdx].multiplier;
            setResult({ bmr, tdee });
        } else {
            setResult(null);
        }
    }, [sex, age, heightUnit, weightUnit, heightCm, heightFt, heightIn, weight, activityIdx]);

    const iCls = 'w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all';
    const toggle = (active: boolean) =>
        `px-4 py-2 text-sm font-bold transition-all ${active ? 'bg-charcoal text-white' : 'bg-white text-charcoal/50 hover:bg-warm-beige/60'}`;

    return (
        <div className="space-y-8">
            {/* Sex */}
            <div className="space-y-3">
                <label className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Biological Sex</label>
                <div className="flex gap-3">
                    {(['male', 'female'] as const).map(s => (
                        <button key={s} onClick={() => setSex(s)}
                            className={`flex-1 rounded-xl py-3 font-bold transition-all ${sex === s ? 'bg-charcoal text-white' : 'bg-warm-beige/50 text-charcoal hover:bg-warm-beige'}`}>
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
                {/* Age */}
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <User className="h-4 w-4 text-primary" /> Age
                    </label>
                    <input type="number" placeholder="30" min="1" max="120" value={age}
                        onChange={e => setAge(e.target.value)} className={iCls} />
                </div>

                {/* Height */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                            <Activity className="h-4 w-4 text-primary" /> Height
                        </label>
                        <div className="flex overflow-hidden rounded-lg border border-charcoal/10">
                            <button onClick={() => setHeightUnit('cm')} className={toggle(heightUnit === 'cm')}>cm</button>
                            <button onClick={() => setHeightUnit('ft')} className={toggle(heightUnit === 'ft')}>ft</button>
                        </div>
                    </div>
                    {heightUnit === 'cm' ? (
                        <input type="number" placeholder="175" value={heightCm}
                            onChange={e => setHeightCm(e.target.value)} className={iCls} />
                    ) : (
                        <div className="flex gap-2">
                            <input type="number" placeholder="5 ft" value={heightFt}
                                onChange={e => setHeightFt(e.target.value)} className={iCls} />
                            <input type="number" placeholder="11 in" max="11" value={heightIn}
                                onChange={e => setHeightIn(e.target.value)} className={iCls} />
                        </div>
                    )}
                </div>

                {/* Weight */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                            <Flame className="h-4 w-4 text-primary" /> Weight
                        </label>
                        <div className="flex overflow-hidden rounded-lg border border-charcoal/10">
                            <button onClick={() => setWeightUnit('kg')}  className={toggle(weightUnit === 'kg')}>kg</button>
                            <button onClick={() => setWeightUnit('lbs')} className={toggle(weightUnit === 'lbs')}>lbs</button>
                        </div>
                    </div>
                    <input type="number" placeholder={weightUnit === 'kg' ? '75' : '165'} value={weight}
                        onChange={e => setWeight(e.target.value)} className={iCls} />
                </div>
            </div>

            {/* Activity Level */}
            <div className="space-y-3">
                <label className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Activity Level</label>
                <div className="grid gap-2 sm:grid-cols-5">
                    {ACTIVITY_LEVELS.map((lvl, i) => (
                        <button key={i} onClick={() => setActivityIdx(i)}
                            className={`rounded-xl border p-3 text-left transition-all ${activityIdx === i
                                ? 'border-charcoal bg-charcoal text-white'
                                : 'border-charcoal/10 bg-warm-beige/30 text-charcoal hover:bg-warm-beige'}`}>
                            <p className="text-xs font-bold leading-tight">{lvl.label}</p>
                            <p className={`mt-0.5 text-[10px] leading-tight ${activityIdx === i ? 'text-white/60' : 'text-charcoal/40'}`}>{lvl.detail}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Result */}
            {result ? (
                <div className="rounded-[2rem] bg-warm-beige/30 p-8 animate-slide-up space-y-6">
                    {/* BMR + TDEE headline */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-2xl border border-charcoal/5 bg-white p-6 text-center shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-widest text-charcoal/40">BMR</p>
                            <p className="mt-2 text-4xl font-bold text-charcoal tabular-nums">{Math.round(result.bmr)}</p>
                            <p className="mt-1 text-xs text-charcoal/40">kcal/day at rest</p>
                        </div>
                        <div className="rounded-2xl bg-charcoal p-6 text-center text-white shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-widest text-white/40">TDEE</p>
                            <p className="mt-2 text-4xl font-bold tabular-nums">{Math.round(result.tdee)}</p>
                            <p className="mt-1 text-xs text-white/40">kcal/day to maintain</p>
                        </div>
                    </div>

                    {/* Goal targets */}
                    <div>
                        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-charcoal/40">Calorie Targets by Goal</p>
                        <div className="grid gap-3 sm:grid-cols-2">
                            {GOALS.map(g => (
                                <div key={g.label}
                                    className="flex items-center justify-between rounded-2xl border border-charcoal/5 bg-white p-4 shadow-sm">
                                    <div>
                                        <p className="text-sm font-bold text-charcoal">{g.label}</p>
                                        <p className="text-[10px] text-charcoal/40">{g.detail}</p>
                                    </div>
                                    <p className={`text-2xl font-bold tabular-nums ${g.color}`}>
                                        {Math.round(result.tdee + g.delta)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Disclaimer */}
                    <div className="flex gap-3 rounded-2xl border border-charcoal/5 bg-white p-4">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <p className="text-xs leading-relaxed text-charcoal/50">
                            Calculated using the <strong>Mifflin-St Jeor equation</strong>. Results are estimates — individual metabolism varies. Consult a registered dietitian for a personalised nutrition plan.
                        </p>
                    </div>
                </div>
            ) : (
                <p className="text-center text-sm text-charcoal/40">Fill in all fields to see your BMR and daily calorie targets.</p>
            )}
        </div>
    );
}
