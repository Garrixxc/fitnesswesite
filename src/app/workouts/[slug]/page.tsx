'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { WorkoutPlayerClient } from './_components/WorkoutPlayerClient';
import { getDemoVideo } from '@/lib/workout-videos';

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
    description: string | null;
    difficulty: string;
    durationEstimate: string;
    steps: WorkoutStep[];
}

export default function WorkoutPlayerPage() {
    const params = useParams();
    const router = useRouter();
    const slug = params.slug as string;

    const [program, setProgram] = useState<WorkoutProgram | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchProgram = async () => {
            try {
                setLoading(true);
                const res = await fetch(`/api/workouts/${slug}`);
                if (res.status === 404) {
                    setError(true);
                    return;
                }
                const data = await res.json();
                setProgram(data.program);
            } catch {
                setError(true);
            } finally {
                setLoading(false);
            }
        };
        fetchProgram();
    }, [slug]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-warm-beige/30">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-charcoal/20 border-t-primary" />
                    <div className="text-lg text-charcoal/60">Loading workout...</div>
                </div>
            </div>
        );
    }

    if (error || !program) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-warm-beige/30 px-6">
                <h1 className="text-4xl font-bold text-charcoal">Workout Not Found</h1>
                <p className="mt-4 text-charcoal/60">The workout you&apos;re looking for doesn&apos;t exist.</p>
                <button
                    onClick={() => router.push('/workouts')}
                    className="mt-8 rounded-full bg-charcoal px-6 py-3 font-semibold text-white transition-all hover:bg-primary active:scale-95"
                >
                    Browse Workouts
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-warm-beige/30 pb-32 md:pb-8">
            {/* Header */}
            <section className="border-b border-charcoal/10 bg-white">
                <div className="mx-auto max-w-5xl px-6 py-8">
                    <button
                        onClick={() => router.push('/workouts')}
                        className="mb-4 flex items-center gap-2 text-sm font-medium text-charcoal/70 transition-colors hover:text-primary"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Workouts
                    </button>

                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <div className="mb-3 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold uppercase tracking-wide text-primary">
                                {program.difficulty}
                            </div>
                            <h1 className="text-4xl font-bold tracking-tight text-charcoal md:text-5xl">
                                {program.title}
                            </h1>
                            <p className="mt-3 text-lg text-charcoal/70">{program.tagline}</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Player */}
            <WorkoutPlayerClient program={program} demoVideo={getDemoVideo(slug)} />
        </div>
    );
}
