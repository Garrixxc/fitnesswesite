'use client';

import { useState, useEffect } from 'react';
import { Flame, Info } from 'lucide-react';

type Goal     = 'cut' | 'maintain' | 'bulk';
type DietPref = 'balanced' | 'low-carb' | 'high-protein';

interface MacroResult {
    calories: number;
    protein:  number;
    carbs:    number;
    fats:     number;
}

const GOAL_OPTIONS: { id: Goal; label: string; detail: string; delta: number }[] = [
    { id: 'cut',      label: 'Cut',      detail: 'Weight loss (−550 kcal)',   delta: -550 },
    { id: 'maintain', label: 'Maintain', detail: 'Maintenance calories',      delta: 0    },
    { id: 'bulk',     label: 'Bulk',     detail: 'Muscle gain (+550 kcal)',   delta: +550 },
];

// [proteinRatio, carbsRatio, fatsRatio] — must sum to 1
const DIET_RATIOS: Record<DietPref, [number, number, number]> = {
    'balanced':     [0.30, 0.40, 0.30],
    'low-carb':     [0.40, 0.20, 0.40],
    'high-protein': [0.45, 0.30, 0.25],
};

const DIET_OPTIONS = [
    { id: 'balanced'     as DietPref, label: 'Balanced',      detail: 'Protein / Carbs / Fat — 30/40/30' },
    { id: 'low-carb'     as DietPref, label: 'Low Carb',      detail: 'Protein / Carbs / Fat — 40/20/40' },
    { id: 'high-protein' as DietPref, label: 'High Protein',  detail: 'Protein / Carbs / Fat — 45/30/25' },
];

// ---- SVG Donut Chart ------------------------------------------------
interface DonutProps { protein: number; carbs: number; fats: number; calories: number }

function DonutChart({ protein, carbs, fats, calories }: DonutProps) {
    const R  = 52;
    const CX = 70;
    const CY = 70;
    const SW = 18;
    const C  = 2 * Math.PI * R;
    const GAP_DEG = 3; // degrees gap between segments

    const total = protein + carbs + fats;
    if (total === 0) return null;

    const segments = [
        { value: protein, color: '#0F766E', label: 'Protein' },
        { value: carbs,   color: '#F97316', label: 'Carbs'   },
        { value: fats,    color: '#8B5CF6', label: 'Fats'    },
    ];

    let accumulated = 0; // fraction 0–1

    const arcs = segments.map(seg => {
        const pct      = seg.value / total;
        const startDeg = accumulated * 360 - 90;      // -90 → start at top
        const arcDeg   = Math.max(0, pct * 360 - GAP_DEG);
        const dashLen  = (arcDeg / 360) * C;
        accumulated   += pct;
        return { ...seg, pct, startDeg, dashLen };
    });

    return (
        <div className="flex flex-col items-center gap-6 sm:flex-row">
            {/* Chart */}
            <div className="shrink-0">
                <svg width="140" height="140" viewBox="0 0 140 140" aria-hidden="true">
                    {/* Background ring */}
                    <circle cx={CX} cy={CY} r={R} fill="none" stroke="#F2EDE6" strokeWidth={SW} />
                    {arcs.map((arc, i) => (
                        <circle
                            key={i}
                            cx={CX} cy={CY} r={R}
                            fill="none"
                            stroke={arc.color}
                            strokeWidth={SW}
                            strokeDasharray={`${arc.dashLen} ${C}`}
                            strokeDashoffset={0}
                            strokeLinecap="butt"
                            transform={`rotate(${arc.startDeg} ${CX} ${CY})`}
                        />
                    ))}
                    {/* Centre label */}
                    <text x={CX} y={CY - 6}  textAnchor="middle" fill="#111111" fontSize="16" fontWeight="bold">
                        {Math.round(calories)}
                    </text>
                    <text x={CX} y={CY + 10} textAnchor="middle" fill="#9CA3AF" fontSize="9">
                        kcal / day
                    </text>
                </svg>
            </div>

            {/* Legend */}
            <div className="w-full space-y-3">
                {arcs.map(arc => (
                    <div key={arc.label} className="flex items-center gap-3">
                        <div className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: arc.color }} />
                        <span className="flex-1 text-sm font-bold text-charcoal">{arc.label}</span>
                        <span className="text-sm text-charcoal/40">{Math.round(arc.pct * 100)}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ---- Main component -------------------------------------------------
export function MacroCalculator() {
    const [tdee, setTdee]         = useState('');
    const [goal, setGoal]         = useState<Goal>('maintain');
    const [diet, setDiet]         = useState<DietPref>('balanced');
    const [result, setResult]     = useState<MacroResult | null>(null);

    useEffect(() => {
        const baseCals = parseFloat(tdee || '0');
        if (baseCals <= 0) { setResult(null); return; }

        const target   = baseCals + GOAL_OPTIONS.find(g => g.id === goal)!.delta;
        const [pR, cR, fR] = DIET_RATIOS[diet];

        setResult({
            calories: target,
            protein:  (target * pR) / 4,
            carbs:    (target * cR) / 4,
            fats:     (target * fR) / 9,
        });
    }, [tdee, goal, diet]);

    const optBtn = (active: boolean) =>
        `rounded-xl border p-4 text-left transition-all ${active
            ? 'border-charcoal bg-charcoal text-white'
            : 'border-charcoal/10 bg-warm-beige/30 text-charcoal hover:bg-warm-beige'}`;

    return (
        <div className="space-y-8">
            {/* TDEE input */}
            <div className="space-y-3">
                <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal/40">
                    <Flame className="h-4 w-4 text-primary" /> Daily TDEE (Maintenance Calories)
                </label>
                <input type="number" placeholder="e.g. 2500" min="0" value={tdee}
                    onChange={e => setTdee(e.target.value)}
                    className="w-full rounded-xl border border-charcoal/10 bg-warm-beige/20 px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" />
                <p className="flex items-center gap-1.5 text-xs text-charcoal/40 italic">
                    <Info className="h-3.5 w-3.5 shrink-0 text-primary" />
                    Don&apos;t know your TDEE? Use the <span className="font-bold not-italic text-primary">Metabolic Rate (BMR)</span> calculator tab first.
                </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
                {/* Goal */}
                <div className="space-y-3">
                    <label className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Fitness Goal</label>
                    <div className="flex flex-col gap-2">
                        {GOAL_OPTIONS.map(g => (
                            <button key={g.id} onClick={() => setGoal(g.id)} className={optBtn(goal === g.id)}>
                                <p className="text-sm font-bold">{g.label}</p>
                                <p className={`text-[11px] mt-0.5 ${goal === g.id ? 'text-white/60' : 'text-charcoal/40'}`}>{g.detail}</p>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Diet preference */}
                <div className="space-y-3">
                    <label className="text-sm font-bold uppercase tracking-widest text-charcoal/40">Macro Split</label>
                    <div className="flex flex-col gap-2">
                        {DIET_OPTIONS.map(d => (
                            <button key={d.id} onClick={() => setDiet(d.id)} className={optBtn(diet === d.id)}>
                                <p className="text-sm font-bold">{d.label}</p>
                                <p className={`text-[11px] mt-0.5 ${diet === d.id ? 'text-white/60' : 'text-charcoal/40'}`}>{d.detail}</p>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Result card */}
            {result ? (
                <div className="rounded-[2rem] bg-warm-beige/30 p-8 animate-slide-up space-y-6">
                    {/* Donut chart */}
                    <DonutChart
                        protein={result.protein}
                        carbs={result.carbs}
                        fats={result.fats}
                        calories={result.calories}
                    />

                    {/* Macro cards */}
                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { label: 'Protein', g: result.protein, kcal: result.protein * 4, color: 'text-primary',   dot: 'bg-primary'   },
                            { label: 'Carbs',   g: result.carbs,   kcal: result.carbs   * 4, color: 'text-accent',    dot: 'bg-accent'    },
                            { label: 'Fats',    g: result.fats,    kcal: result.fats    * 9, color: 'text-violet-500', dot: 'bg-violet-500' },
                        ].map(m => (
                            <div key={m.label} className="rounded-2xl border border-charcoal/5 bg-white p-4 text-center shadow-sm">
                                <div className={`mx-auto mb-2 h-2.5 w-2.5 rounded-full ${m.dot}`} />
                                <p className="text-[10px] font-bold uppercase tracking-widest text-charcoal/40">{m.label}</p>
                                <p className={`mt-1 text-2xl font-bold tabular-nums ${m.color}`}>{Math.round(m.g)}g</p>
                                <p className="text-[10px] text-charcoal/30 mt-0.5">{Math.round(m.kcal)} kcal</p>
                            </div>
                        ))}
                    </div>

                    <p className="text-center text-[11px] italic text-charcoal/40">
                        * Protein & carbs = 4 kcal/g · Fat = 9 kcal/g
                    </p>
                </div>
            ) : (
                <p className="text-center text-sm text-charcoal/40">Enter your TDEE to see your macro breakdown.</p>
            )}
        </div>
    );
}
