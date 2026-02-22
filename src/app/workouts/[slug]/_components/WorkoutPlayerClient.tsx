'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Play,
    Pause,
    SkipForward,
    RotateCcw,
    Check,
    Share2,
    Trophy,
    ChevronDown,
    ChevronUp,
    Volume2,
    VolumeX,
} from 'lucide-react';
import { track } from '@/lib/analytics';
import {
    Intensity,
    Pace,
    estimateSegmentCalories,
    estimateWorkoutCalories,
    INTENSITY_MULTIPLIER,
    PACE_SECONDS_PER_REP,
    FitnessProfile
} from '@/lib/calories';
import { FitnessProfileModal } from '@/components/workouts/FitnessProfileModal';
import { WorkoutDemoVideo } from '@/components/workouts/WorkoutDemoVideo';
import type { DemoVideo } from '@/lib/workout-videos';
import { getExerciseVideo } from '@/lib/workout-videos';
import { Badge } from '@/components/ui/badge';
import { Flame, Clock, Zap, Gauge } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

/* ─── Types ─── */
interface WorkoutStep {
    id: string;
    order: number;
    title: string;
    stepType: 'TIMER' | 'REPS' | 'REST';
    durationSeconds: number | null;
    reps: number | null;
    instructions: string | null;
    metValue?: number | null;
}

interface WorkoutProgram {
    id: string;
    slug: string;
    title: string;
    tagline: string;
    description?: string | null;
    difficulty: string;
    durationEstimate: string;
    steps: WorkoutStep[];
}

type PlayerStatus = 'idle' | 'running' | 'paused' | 'completed';

/* ─── Helpers ─── */
function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
}

/* ─── Voice Coach ─── */
function speak(text: string, voiceEnabled: boolean) {
    if (!voiceEnabled) return;
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    // Cancel any in-progress speech to avoid overlap
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;
    utterance.volume = 0.9;
    // Pick a good English voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
        (v) => v.lang.startsWith('en') && (v.name.includes('Samantha') || v.name.includes('Google') || v.name.includes('Daniel'))
    );
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
}

function getStepAnnouncement(step: { title: string; stepType: string; durationSeconds: number | null; reps: number | null; instructions: string | null }): string {
    if (step.stepType === 'REST') {
        return `Rest. ${step.durationSeconds} seconds.`;
    }
    if (step.stepType === 'REPS') {
        return `${step.title}. ${step.reps} reps. ${step.instructions || 'Go!'}`;
    }
    return `${step.title}. ${step.durationSeconds} seconds. Let's go!`;
}

/* ─── Component ─── */
export function WorkoutPlayerClient({ program, demoVideo }: { program: WorkoutProgram; demoVideo?: DemoVideo }) {
    const steps = program.steps;
    const totalSteps = steps.length;

    // State
    const [currentStepIdx, setCurrentStepIdx] = useState(0);
    const [status, setStatus] = useState<PlayerStatus>('idle');
    const [timeLeft, setTimeLeft] = useState(0);
    const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
    const [elapsedTotal, setElapsedTotal] = useState(0);
    const [savingCompletion, setSavingCompletion] = useState(false);
    const [completionSaved, setCompletionSaved] = useState(false);
    const [showStepList, setShowStepList] = useState(false);
    const [voiceEnabled, setVoiceEnabled] = useState(true);

    // Calorie & Profile State
    const [profile, setProfile] = useState<FitnessProfile | null>(null);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [intensity, setIntensity] = useState<Intensity>('Standard');
    const [pace, setPace] = useState<Pace>('Normal');
    const [caloriesBurned, setCaloriesBurned] = useState(0);
    const [startTime, setStartTime] = useState<Date | null>(null);

    // Fetch profile on mount
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await fetch('/api/profile/fitness');
                if (res.ok) {
                    const data = await res.json();
                    if (data.profile) setProfile(data.profile);
                }
            } catch (err) {
                console.error('Error fetching profile:', err);
            }
        };
        fetchProfile();
    }, []);

    // Refs for interval
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const totalTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const currentStep = steps[currentStepIdx];
    const isTimedStep = currentStep?.stepType === 'TIMER' || currentStep?.stepType === 'REST';

    // ----- Timer control -----
    const clearTimers = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    const startTimer = useCallback(
        (seconds: number) => {
            clearTimers();
            setTimeLeft(seconds);
            intervalRef.current = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearTimers();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        },
        [clearTimers]
    );

    // Auto-advance when timer hits 0
    useEffect(() => {
        if (status === 'running' && isTimedStep && timeLeft === 0 && intervalRef.current === null) {
            // Timer just finished — mark step and advance
            const timer = setTimeout(() => {
                markStepDone(currentStepIdx);
            }, 300);
            return () => clearTimeout(timer);
        }
        // Countdown voice cues
        if (status === 'running' && isTimedStep && voiceEnabled) {
            if (timeLeft === 10) speak('10 seconds', voiceEnabled);
            else if (timeLeft === 5) speak('5', voiceEnabled);
            else if (timeLeft === 3) speak('3', voiceEnabled);
            else if (timeLeft === 2) speak('2', voiceEnabled);
            else if (timeLeft === 1) speak('1', voiceEnabled);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [timeLeft, status, currentStepIdx]);

    // Total elapsed counter
    useEffect(() => {
        if (status === 'running') {
            totalTimerRef.current = setInterval(() => {
                setElapsedTotal((prev) => prev + 1);
            }, 1000);
        } else {
            if (totalTimerRef.current) {
                clearInterval(totalTimerRef.current);
                totalTimerRef.current = null;
            }
        }
        return () => {
            if (totalTimerRef.current) {
                clearInterval(totalTimerRef.current);
            }
        };
    }, [status]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            clearTimers();
            if (totalTimerRef.current) clearInterval(totalTimerRef.current);
        };
    }, [clearTimers]);

    // ----- Actions -----
    const startWorkout = (userProfile?: FitnessProfile) => {
        const activeProfile = userProfile || profile;
        if (!activeProfile) {
            setShowProfileModal(true);
            return;
        }

        setStatus('running');
        setCurrentStepIdx(0);
        setCompletedSteps(new Set());
        setElapsedTotal(0);
        setCaloriesBurned(0);
        setStartTime(new Date());
        setCompletionSaved(false);
        track('workout_started', {
            programId: program.id,
            intensity,
            pace
        });

        const step = steps[0];
        speak(`Let's go! ${getStepAnnouncement(step)}`, voiceEnabled);
        if (step.stepType === 'TIMER' || step.stepType === 'REST') {
            startTimer(step.durationSeconds || 0);
        }
    };

    const pauseWorkout = () => {
        setStatus('paused');
        clearTimers();
        if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
    };

    const resumeWorkout = () => {
        setStatus('running');
        if (isTimedStep && timeLeft > 0) {
            startTimer(timeLeft);
        }
    };

    const markStepDone = (idx: number) => {
        const step = steps[idx];

        // Add calories for the current step
        if (profile) {
            const stepCalories = estimateSegmentCalories(step, profile, intensity, pace);
            setCaloriesBurned(prev => prev + stepCalories);
        }

        const newCompleted = new Set(completedSteps);
        newCompleted.add(idx);
        setCompletedSteps(newCompleted);

        track('step_completed', { programId: program.id, stepIndex: idx });

        const nextIdx = idx + 1;
        if (nextIdx >= totalSteps) {
            // Workout complete
            setStatus('completed');
            clearTimers();
            speak('Workout complete! Amazing work!', voiceEnabled);

            // Final calorie adjustment for the whole workout might be more accurate
            // but incremental addition is better for real-time display.
            saveCompletion(newCompleted.size);
        } else {
            setCurrentStepIdx(nextIdx);
            const nextStep = steps[nextIdx];
            speak(getStepAnnouncement(nextStep), voiceEnabled);
            if (nextStep.stepType === 'TIMER' || nextStep.stepType === 'REST') {
                startTimer(nextStep.durationSeconds || 0);
            } else {
                clearTimers();
                setTimeLeft(0);
            }
        }
    };

    const skipStep = () => {
        if (status !== 'running' && status !== 'paused') return;
        markStepDone(currentStepIdx);
    };

    const restartWorkout = () => {
        clearTimers();
        if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
        setStatus('idle');
        setCurrentStepIdx(0);
        setTimeLeft(0);
        setCompletedSteps(new Set());
        setElapsedTotal(0);
        setCompletionSaved(false);
    };

    const saveCompletion = async (stepsCount: number) => {
        try {
            setSavingCompletion(true);
            await fetch(`/api/workouts/${program.slug}/complete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    totalTimeSeconds: elapsedTotal,
                    stepsCompletedCount: stepsCount,
                    caloriesBurned: Math.round(caloriesBurned),
                    intensity,
                    pace,
                    startedAt: startTime?.toISOString() || new Date().toISOString(),
                }),
            });
            setCompletionSaved(true);
        } catch (err) {
            console.error('Failed to save completion:', err);
        } finally {
            setSavingCompletion(false);
        }
    };

    const handleShare = async () => {
        const url = window.location.href;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: program.title,
                    text: `I just completed "${program.title}" on AthleteCult!`,
                    url,
                });
            } catch {
                // cancelled
            }
        } else {
            await navigator.clipboard.writeText(url);
            alert('Link copied to clipboard!');
        }
    };

    // ----- Progress -----
    const progressPercent = totalSteps > 0 ? (completedSteps.size / totalSteps) * 100 : 0;
    const timerPercent =
        isTimedStep && currentStep.durationSeconds
            ? ((currentStep.durationSeconds - timeLeft) / currentStep.durationSeconds) * 100
            : 0;

    // ----- Render -----

    // Completed state
    if (status === 'completed') {
        return (
            <section className="px-6 py-16">
                <div className="mx-auto max-w-2xl">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                        className="rounded-3xl border border-charcoal/10 bg-white p-12 text-center shadow-xl"
                    >
                        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
                            <Trophy className="h-12 w-12 text-green-600" />
                        </div>
                        <h2 className="text-3xl font-bold text-charcoal">Workout Completed</h2>
                        <p className="mt-4 text-lg text-charcoal/60">
                            You crushed <span className="font-bold text-charcoal">{program.title}</span>
                        </p>

                        <div className="mt-8 grid grid-cols-2 gap-4">
                            <div className="rounded-2xl bg-warm-beige/30 p-6">
                                <div className="text-2xl font-bold text-charcoal">{formatTime(elapsedTotal)}</div>
                                <div className="mt-1 text-sm text-charcoal/60">Total Time</div>
                            </div>
                            <div className="rounded-2xl bg-warm-beige/30 p-6">
                                <div className="text-2xl font-bold text-charcoal">
                                    {completedSteps.size}/{totalSteps}
                                </div>
                                <div className="mt-1 text-sm text-charcoal/60">Steps Done</div>
                            </div>
                            <div className="rounded-2xl bg-orange-50 p-6 border border-orange-100 col-span-2">
                                <div className="flex items-center justify-center gap-2 mb-1">
                                    <Flame className="h-5 w-5 text-orange-600 fill-orange-600" />
                                    <span className="text-sm font-semibold uppercase tracking-wider text-orange-600">Est. Calories Burned</span>
                                </div>
                                <div className="text-4xl font-black text-charcoal">
                                    {Math.round(caloriesBurned)} kcal
                                </div>
                                <div className="mt-2 flex items-center justify-center gap-4 text-xs font-medium text-charcoal/40">
                                    <span className="flex items-center gap-1"><Zap className="h-3 w-3" /> {intensity} Intensity</span>
                                    <span className="flex items-center gap-1"><Gauge className="h-3 w-3" /> {pace} Pace</span>
                                </div>
                            </div>
                        </div>

                        {savingCompletion && (
                            <p className="mt-6 text-sm text-charcoal/50">Saving your progress...</p>
                        )}
                        {completionSaved && (
                            <p className="mt-6 text-sm font-medium text-green-600">Saved to your profile</p>
                        )}

                        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
                            <button
                                onClick={restartWorkout}
                                className="flex items-center justify-center gap-2 rounded-full border border-charcoal/20 bg-white px-6 py-3 font-semibold text-charcoal transition-all hover:bg-light-grey active:scale-95"
                            >
                                <RotateCcw className="h-4 w-4" />
                                Do Again
                            </button>
                            <button
                                onClick={handleShare}
                                className="flex items-center justify-center gap-2 rounded-full bg-charcoal px-6 py-3 font-semibold text-white transition-all hover:bg-primary active:scale-95"
                            >
                                <Share2 className="h-4 w-4" />
                                Share
                            </button>
                        </div>
                    </motion.div>
                </div>
            </section>
        );
    }

    return (
        <section className="px-6 py-8 md:py-12">
            <div className="mx-auto max-w-6xl">
                <div className={`grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_280px]`}>

                    {/* Video Panel (left on desktop, top on mobile) */}
                    {(() => {
                        const currentStep = steps[currentStepIdx];
                        const currentStepVideo = currentStep
                            ? getExerciseVideo(currentStep.title, currentStep.stepType)
                            : demoVideo;
                        const videoToShow = currentStepVideo || demoVideo;
                        if (!videoToShow) return null;
                        return (
                            <div className="lg:sticky lg:top-24 lg:self-start">
                                <WorkoutDemoVideo
                                    mp4Url={videoToShow.mp4Url}
                                    imageUrl={videoToShow.imageUrl}
                                    posterUrl={videoToShow.posterUrl}
                                    title={currentStep?.title || program.title}
                                    attribution={videoToShow.attribution}
                                />
                            </div>
                        );
                    })()}

                    {/* Main Panel */}
                    <div>
                        {/* Progress Bar */}
                        <div className="mb-8">
                            <div className="mb-2 flex items-center justify-between text-sm">
                                <span className="font-semibold text-charcoal">
                                    Step {currentStepIdx + 1} of {totalSteps}
                                </span>
                                <span className="text-charcoal/50">{Math.round(progressPercent)}% done</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-charcoal/10">
                                <motion.div
                                    className="h-full rounded-full bg-primary"
                                    initial={false}
                                    animate={{ width: `${progressPercent}%` }}
                                    transition={{ duration: 0.3 }}
                                />
                            </div>
                        </div>

                        {/* Current Step Card */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentStepIdx}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.25 }}
                                className="rounded-3xl border border-charcoal/10 bg-white p-8 shadow-xl md:p-12"
                            >
                                {/* Step Type Badge */}
                                <div className="mb-4 flex items-center gap-3">
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${currentStep.stepType === 'REST'
                                            ? 'bg-blue-100 text-blue-700'
                                            : currentStep.stepType === 'REPS'
                                                ? 'bg-purple-100 text-purple-700'
                                                : 'bg-orange-100 text-orange-700'
                                            }`}
                                    >
                                        {currentStep.stepType}
                                    </span>
                                    {status === 'running' && (
                                        <span className="flex items-center gap-1.5 text-xs font-medium text-green-600">
                                            <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
                                            Active
                                        </span>
                                    )}
                                </div>

                                {/* Step Title */}
                                <h2 className="text-3xl font-bold text-charcoal md:text-4xl">
                                    {currentStep.title}
                                </h2>

                                {currentStep.instructions && (
                                    <p className="mt-3 text-charcoal/60">{currentStep.instructions}</p>
                                )}

                                {/* Timer Display */}
                                {isTimedStep && (
                                    <div className="mt-8 flex flex-col items-center">
                                        {/* Circular progress ring */}
                                        <div className="relative h-48 w-48 md:h-56 md:w-56">
                                            <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                                                <circle
                                                    cx="50"
                                                    cy="50"
                                                    r="44"
                                                    fill="none"
                                                    className="stroke-charcoal/10"
                                                    strokeWidth="6"
                                                />
                                                <circle
                                                    cx="50"
                                                    cy="50"
                                                    r="44"
                                                    fill="none"
                                                    className={
                                                        currentStep.stepType === 'REST'
                                                            ? 'stroke-blue-500'
                                                            : 'stroke-primary'
                                                    }
                                                    strokeWidth="6"
                                                    strokeLinecap="round"
                                                    strokeDasharray={`${2 * Math.PI * 44}`}
                                                    strokeDashoffset={`${2 * Math.PI * 44 * (1 - timerPercent / 100)}`}
                                                    style={{ transition: 'stroke-dashoffset 0.3s ease' }}
                                                />
                                            </svg>
                                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                                <span className="text-5xl font-bold tabular-nums text-charcoal md:text-6xl">
                                                    {status === 'idle' ? formatTime(currentStep.durationSeconds || 0) : formatTime(timeLeft)}
                                                </span>
                                                <span className="mt-1 text-sm text-charcoal/50">
                                                    {currentStep.stepType === 'REST' ? 'rest' : 'remaining'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Reps Display */}
                                {currentStep.stepType === 'REPS' && (
                                    <div className="mt-8 flex flex-col items-center">
                                        <div className="flex h-48 w-48 flex-col items-center justify-center rounded-full border-4 border-purple-200 bg-purple-50 md:h-56 md:w-56">
                                            <span className="text-5xl font-bold text-charcoal md:text-6xl">
                                                {currentStep.reps}
                                            </span>
                                            <span className="mt-1 text-sm text-charcoal/50">reps</span>
                                        </div>

                                        {status === 'running' && (
                                            <button
                                                onClick={() => markStepDone(currentStepIdx)}
                                                className="mt-8 flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-lg font-bold text-white shadow-lg transition-all hover:bg-primary/90 active:scale-95"
                                            >
                                                <Check className="h-5 w-5" />
                                                Done
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* Calorie Estimation Progress */}
                                {status === 'running' && profile && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="mt-8 flex items-center justify-center gap-2 text-charcoal/40 bg-warm-beige/20 py-2 px-4 rounded-full w-fit mx-auto"
                                    >
                                        <Flame className="h-4 w-4 text-orange-500 fill-orange-500" />
                                        <span className="text-sm font-medium">Estimated {Math.round(caloriesBurned)} kcal so far</span>
                                    </motion.div>
                                )}

                                {/* Controls */}
                                <div className="mt-10 flex flex-col items-center gap-6">
                                    {status === 'idle' && (
                                        <>
                                            <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
                                                <div className="space-y-1.5">
                                                    <Label className="text-xs font-bold uppercase tracking-wider text-charcoal/40 pl-1">Intensity</Label>
                                                    <Select value={intensity} onValueChange={(v) => setIntensity(v as Intensity)}>
                                                        <SelectTrigger className="rounded-xl border-charcoal/10">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Easy">Easy (0.9x)</SelectItem>
                                                            <SelectItem value="Standard">Standard (1.0x)</SelectItem>
                                                            <SelectItem value="Beast">Beast (1.15x)</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label className="text-xs font-bold uppercase tracking-wider text-charcoal/40 pl-1">Pace</Label>
                                                    <Select value={pace} onValueChange={(v) => setPace(v as Pace)}>
                                                        <SelectTrigger className="rounded-xl border-charcoal/10">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Slow">Slow</SelectItem>
                                                            <SelectItem value="Normal">Normal</SelectItem>
                                                            <SelectItem value="Fast">Fast</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => startWorkout()}
                                                className="flex items-center gap-3 rounded-full bg-charcoal px-10 py-4 text-lg font-bold text-white shadow-lg transition-all hover:bg-primary active:scale-95"
                                            >
                                                <Play className="h-5 w-5" fill="white" />
                                                Start Workout
                                            </button>
                                        </>
                                    )}

                                    <div className="flex items-center justify-center gap-4">
                                        {status === 'running' && (
                                            <>
                                                <button
                                                    onClick={pauseWorkout}
                                                    className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-charcoal/20 bg-white text-charcoal transition-all hover:border-charcoal/40 active:scale-95"
                                                    title="Pause"
                                                >
                                                    <Pause className="h-6 w-6" />
                                                </button>
                                                <button
                                                    onClick={skipStep}
                                                    className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-charcoal/20 bg-white text-charcoal transition-all hover:border-charcoal/40 active:scale-95"
                                                    title="Skip step"
                                                >
                                                    <SkipForward className="h-6 w-6" />
                                                </button>
                                                <button
                                                    onClick={restartWorkout}
                                                    className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-charcoal/20 bg-white text-charcoal transition-all hover:border-charcoal/40 active:scale-95"
                                                    title="Restart"
                                                >
                                                    <RotateCcw className="h-5 w-5" />
                                                </button>
                                            </>
                                        )}

                                        {status === 'paused' && (
                                            <>
                                                <button
                                                    onClick={resumeWorkout}
                                                    className="flex items-center gap-3 rounded-full bg-charcoal px-8 py-4 text-lg font-bold text-white shadow-lg transition-all hover:bg-primary active:scale-95"
                                                >
                                                    <Play className="h-5 w-5" fill="white" />
                                                    Resume
                                                </button>
                                                <button
                                                    onClick={restartWorkout}
                                                    className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-charcoal/20 bg-white text-charcoal transition-all hover:border-charcoal/40 active:scale-95"
                                                    title="Restart"
                                                >
                                                    <RotateCcw className="h-5 w-5" />
                                                </button>
                                            </>
                                        )}
                                    </div>

                                    {/* Voice toggle */}
                                    <div className="mt-4 flex justify-center">
                                        <button
                                            onClick={() => setVoiceEnabled(!voiceEnabled)}
                                            className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${voiceEnabled
                                                ? 'bg-primary/10 text-primary'
                                                : 'bg-charcoal/5 text-charcoal/40'
                                                }`}
                                            title={voiceEnabled ? 'Mute voice coach' : 'Enable voice coach'}
                                        >
                                            {voiceEnabled ? (
                                                <><Volume2 className="h-4 w-4" /> Voice On</>
                                            ) : (
                                                <><VolumeX className="h-4 w-4" /> Voice Off</>
                                            )}
                                        </button>
                                    </div>

                                    {/* Elapsed total */}
                                    {status !== 'idle' && (
                                        <div className="mt-6 text-center text-sm text-charcoal/40">
                                            Total elapsed: {formatTime(elapsedTotal)}
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Step List Sidebar (desktop) */}
                    <div className="hidden lg:block">
                        <div className="sticky top-24 rounded-3xl border border-charcoal/10 bg-white p-6 shadow-card">
                            <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-charcoal/40">
                                Steps
                            </h3>
                            <div className="space-y-2">
                                {steps.map((step, idx) => {
                                    const isDone = completedSteps.has(idx);
                                    const isCurrent = idx === currentStepIdx && status !== 'idle';
                                    return (
                                        <div
                                            key={step.id}
                                            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${isCurrent
                                                ? 'bg-primary/10 font-semibold text-primary'
                                                : isDone
                                                    ? 'text-charcoal/40 line-through'
                                                    : 'text-charcoal/70'
                                                }`}
                                        >
                                            <div
                                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${isDone
                                                    ? 'bg-green-100 text-green-600'
                                                    : isCurrent
                                                        ? 'bg-primary text-white'
                                                        : 'bg-charcoal/10 text-charcoal/50'
                                                    }`}
                                            >
                                                {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                                            </div>
                                            <span className="flex-1 truncate">{step.title}</span>
                                            <span className="shrink-0 text-xs text-charcoal/40">
                                                {step.stepType === 'REPS'
                                                    ? `${step.reps}r`
                                                    : step.durationSeconds
                                                        ? `${step.durationSeconds}s`
                                                        : ''}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Step List (mobile) */}
                <div className="mt-6 lg:hidden">
                    <button
                        onClick={() => setShowStepList(!showStepList)}
                        className="flex w-full items-center justify-between rounded-2xl border border-charcoal/10 bg-white px-6 py-4 font-semibold text-charcoal"
                    >
                        <span>All Steps ({totalSteps})</span>
                        {showStepList ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                    </button>

                    <AnimatePresence>
                        {showStepList && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                            >
                                <div className="mt-2 rounded-2xl border border-charcoal/10 bg-white p-4 space-y-1">
                                    {steps.map((step, idx) => {
                                        const isDone = completedSteps.has(idx);
                                        const isCurrent = idx === currentStepIdx && status !== 'idle';
                                        return (
                                            <div
                                                key={step.id}
                                                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${isCurrent
                                                    ? 'bg-primary/10 font-semibold text-primary'
                                                    : isDone
                                                        ? 'text-charcoal/40 line-through'
                                                        : 'text-charcoal/70'
                                                    }`}
                                            >
                                                <div
                                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${isDone
                                                        ? 'bg-green-100 text-green-600'
                                                        : isCurrent
                                                            ? 'bg-primary text-white'
                                                            : 'bg-charcoal/10 text-charcoal/50'
                                                        }`}
                                                >
                                                    {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                                                </div>
                                                <span className="flex-1 truncate">{step.title}</span>
                                                <span className="shrink-0 text-xs text-charcoal/40">
                                                    {step.stepType === 'REPS'
                                                        ? `${step.reps}r`
                                                        : step.durationSeconds
                                                            ? `${step.durationSeconds}s`
                                                            : ''}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <FitnessProfileModal
                isOpen={showProfileModal}
                onClose={() => setShowProfileModal(false)}
                onSuccess={(newProfile) => {
                    setProfile(newProfile);
                    startWorkout(newProfile);
                }}
            />
        </section>
    );
}
