'use client';

import { useState, useEffect } from 'react';
import { User, Activity, Info } from 'lucide-react';

type HeightUnit = 'cm' | 'ft';
type WeightUnit = 'kg' | 'lbs';

interface Category {
    label: string;
    color: string;
    textColor: string;
    min: number;
    max: number;
    flex: number; // relative width of bar segment
}

const CATEGORIES: Category[] = [
    { label: 'Underweight', color: '#3B82F6', textColor: 'text-blue-500',    min: 0,  max: 18.5, flex: 1   },
    { label: 'Normal',      color: '#10B981', textColor: 'text-emerald-500', min: 18.5, max: 25, flex: 1.3 },
    { label: 'Overweight',  color: '#F59E0B', textColor: 'text-amber-500',   min: 25, max: 30,   flex: 1   },
    { label: 'Obese',       color: '#EF4444', textColor: 'text-red-500',     min: 30, max: 50,   flex: 1.5 },
];

function getCategory(bmi: number) {
    return CATEGORIES.find(c => bmi < c.max) ?? CATEGORIES[CATEGORIES.length - 1];
}

// Maps BMI to 0-100% position on the display bar (range 10–45)
function bmiToPercent(bmi: number): number {
    return Math.min(Math.max(((bmi - 10) / 35) * 100, 1), 99);
}

export function BMICalculator() {
    const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm');
    const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg');
    const [heightCm, setHeightCm]     = useState('');
    const [heightFt, setHeightFt]     = useState('');
    const [heightIn, setHeightIn]     = useState('');
    const [weight, setWeight]         = useState('');
    const [bmi, setBmi]               = useState<number | null>(null);

    useEffect(() => {
        let heightM = 0;
        if (heightUnit === 'cm') {
            heightM = parseFloat(heightCm || '0') / 100;
        } else {
            const ft  = parseFloat(heightFt || '0');
            const ins = parseFloat(heightIn || '0');
            heightM = (ft * 12 + ins) * 0.0254;
        }

        let weightKg = parseFloat(weight || '0');
        if (weightUnit === 'lbs') weightKg = weightKg * 0.453592;

        if (heightM > 0.5 && weightKg > 10) {
            setBmi(weightKg / (heightM * heightM));
        } else {
            setBmi(null);
        }
    }, [heightUnit, weightUnit, heightCm, heightFt, heightIn, weight]);

    const iCls = 'w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all';
    const toggle = (active: boolean) =>
        `px-4 py-2 text-sm font-bold transition-all ${active ? 'bg-charcoal text-white' : 'bg-white text-charcoal/50 hover:bg-warm-beige/60'}`;

    const category = bmi !== null ? getCategory(bmi) : null;

    return (
        <div className="space-y-8">
            {/* Height input */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Activity className="h-4 w-4 text-primary" /> Height
                    </label>
                    <div className="flex overflow-hidden rounded-xl border border-charcoal/10">
                        <button onClick={() => setHeightUnit('cm')} className={toggle(heightUnit === 'cm')}>cm</button>
                        <button onClick={() => setHeightUnit('ft')} className={toggle(heightUnit === 'ft')}>ft / in</button>
                    </div>
                </div>
                {heightUnit === 'cm' ? (
                    <input type="number" placeholder="175" min="50" max="280" value={heightCm}
                        onChange={e => setHeightCm(e.target.value)} className={iCls} />
                ) : (
                    <div className="flex gap-3">
                        <div className="flex-1">
                            <input type="number" placeholder="5" min="1" max="9" value={heightFt}
                                onChange={e => setHeightFt(e.target.value)} className={iCls} />
                            <p className="text-[10px] text-charcoal/30 mt-1">feet</p>
                        </div>
                        <div className="flex-1">
                            <input type="number" placeholder="11" min="0" max="11" value={heightIn}
                                onChange={e => setHeightIn(e.target.value)} className={iCls} />
                            <p className="text-[10px] text-charcoal/30 mt-1">inches</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Weight input */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <User className="h-4 w-4 text-primary" /> Weight
                    </label>
                    <div className="flex overflow-hidden rounded-xl border border-charcoal/10">
                        <button onClick={() => setWeightUnit('kg')}  className={toggle(weightUnit === 'kg')}>kg</button>
                        <button onClick={() => setWeightUnit('lbs')} className={toggle(weightUnit === 'lbs')}>lbs</button>
                    </div>
                </div>
                <input type="number" placeholder={weightUnit === 'kg' ? '70' : '154'} min="1" value={weight}
                    onChange={e => setWeight(e.target.value)} className={iCls} />
            </div>

            {/* Result card */}
            {bmi !== null && category && (
                <div className="rounded-[2rem] bg-warm-beige/30 p-8 animate-slide-up space-y-6">
                    {/* Big number */}
                    <div className="text-center">
                        <p className="text-xs font-bold uppercase tracking-widest text-charcoal/40">Your BMI</p>
                        <p className={`mt-2 text-7xl font-bold ${category.textColor}`}>{bmi.toFixed(1)}</p>
                        <p className={`mt-1 text-lg font-bold ${category.textColor}`}>{category.label}</p>
                    </div>

                    {/* Visual scale bar */}
                    <div className="space-y-1 pt-2">
                        {/* Gradient bar */}
                        <div className="relative flex h-4 w-full overflow-hidden rounded-full">
                            {CATEGORIES.map(c => (
                                <div key={c.label} style={{ flex: c.flex, backgroundColor: c.color }} />
                            ))}
                        </div>
                        {/* Marker */}
                        <div className="relative h-3 w-full">
                            <div
                                className="absolute top-0 flex flex-col items-center transition-all duration-500"
                                style={{ left: `${bmiToPercent(bmi)}%`, transform: 'translateX(-50%)' }}
                            >
                                <div className="h-0 w-0"
                                    style={{ borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderBottom: '7px solid #111111' }} />
                            </div>
                        </div>
                        {/* Scale labels */}
                        <div className="flex justify-between text-[10px] font-bold text-charcoal/40 pt-1">
                            <span>Under<br />weight<br />&lt;18.5</span>
                            <span className="text-center">Normal<br />18.5–25</span>
                            <span className="text-center">Over<br />weight<br />25–30</span>
                            <span className="text-right">Obese<br />&gt;30</span>
                        </div>
                    </div>

                    {/* Disclaimer */}
                    <div className="flex gap-3 rounded-2xl border border-charcoal/5 bg-white p-4">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <p className="text-xs leading-relaxed text-charcoal/50">
                            BMI is a general screening tool — it doesn&apos;t account for muscle mass, bone density, age, or distribution of fat. Use it as a starting point, not a diagnosis. Consult a healthcare professional for a complete assessment.
                        </p>
                    </div>
                </div>
            )}

            {!bmi && (
                <p className="text-center text-sm text-charcoal/40">Enter your height and weight to see your BMI.</p>
            )}
        </div>
    );
}
