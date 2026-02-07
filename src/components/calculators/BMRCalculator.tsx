'use client';

import { useState } from 'react';
import { User, Activity, Flame, RotateCcw } from 'lucide-react';

export function BMRCalculator() {
    const [gender, setGender] = useState<'male' | 'female'>('male');
    const [age, setAge] = useState('');
    const [weight, setWeight] = useState('');
    const [height, setHeight] = useState('');
    const [activity, setActivity] = useState('1.2');
    const [bmr, setBmr] = useState<number | null>(null);

    const calculate = () => {
        const w = parseFloat(weight);
        const h = parseFloat(height);
        const a = parseFloat(age);

        if (w > 0 && h > 0 && a > 0) {
            let value = 0;
            if (gender === 'male') {
                value = 10 * w + 6.25 * h - 5 * a + 5;
            } else {
                value = 10 * w + 6.25 * h - 5 * a - 161;
            }
            setBmr(value);
        }
    };

    const reset = () => {
        setAge(''); setWeight(''); setHeight(''); setBmr(null);
    };

    const activityLevels = [
        { label: 'Sedentary (Little/no exercise)', value: '1.2' },
        { label: 'Lightly Active (1-3 days/week)', value: '1.375' },
        { label: 'Moderately Active (3-5 days/week)', value: '1.55' },
        { label: 'Very Active (6-7 days/week)', value: '1.725' },
        { label: 'Extra Active (Professional athlete)', value: '1.9' },
    ];

    return (
        <div className="space-y-8">
            <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-3">
                    <label className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Gender</label>
                    <div className="flex gap-4">
                        <button
                            onClick={() => setGender('male')}
                            className={`flex-1 rounded-xl py-3 font-bold transition-all ${gender === 'male' ? 'bg-charcoal text-white' : 'bg-warm-beige/50 text-charcoal hover:bg-warm-beige'}`}
                        >
                            Male
                        </button>
                        <button
                            onClick={() => setGender('female')}
                            className={`flex-1 rounded-xl py-3 font-bold transition-all ${gender === 'female' ? 'bg-charcoal text-white' : 'bg-warm-beige/50 text-charcoal hover:bg-warm-beige'}`}
                        >
                            Female
                        </button>
                    </div>
                </div>
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <User className="h-4 w-4 text-primary" />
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
                        <Activity className="h-4 w-4 text-primary" />
                        Height (cm)
                    </label>
                    <input
                        type="number"
                        placeholder="175"
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary outline-none transition-all"
                    />
                </div>
                <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                        <Flame className="h-4 w-4 text-primary" />
                        Weight (kg)
                    </label>
                    <input
                        type="number"
                        placeholder="75"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary outline-none transition-all"
                    />
                </div>
            </div>

            <div className="space-y-3">
                <label className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Activity Level</label>
                <select
                    value={activity}
                    onChange={(e) => setActivity(e.target.value)}
                    className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary outline-none transition-all"
                >
                    {activityLevels.map(lvl => (
                        <option key={lvl.value} value={lvl.value}>{lvl.label}</option>
                    ))}
                </select>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <button
                    onClick={calculate}
                    className="flex-1 rounded-2xl bg-charcoal py-4 font-bold text-white transition-all hover:bg-primary active:scale-95"
                >
                    Calculate BMR
                </button>
                <button
                    onClick={reset}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-charcoal/10 bg-white px-8 py-4 font-bold text-charcoal transition-all hover:bg-warm-beige active:scale-95"
                >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                </button>
            </div>

            {bmr !== null && (
                <div className="rounded-[2rem] bg-warm-beige/30 p-10 text-center animate-fade-in space-y-8">
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Basal Metabolic Rate</h3>
                        <div className="mt-4 text-6xl font-bold text-charcoal">{bmr.toFixed(0)}</div>
                        <p className="text-sm font-medium text-charcoal/40 mt-2">Calories/Day</p>
                    </div>

                    <div className="pt-8 border-t border-charcoal/5">
                        <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal/40">TDEE (Total Daily Energy Expenditure)</h3>
                        <div className="mt-4 text-6xl font-bold text-primary">{(bmr * parseFloat(activity)).toFixed(0)}</div>
                        <p className="text-sm font-medium text-charcoal/40 mt-2">Calories/Day to maintain weight</p>
                    </div>
                    <p className="text-sm text-charcoal/50 leading-relaxed max-w-sm mx-auto">
                        BMR is the absolute minimum calories needed to keep your body functioning at rest.
                    </p>
                </div>
            )}
        </div>
    );
}
