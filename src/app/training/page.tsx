import Link from 'next/link';
import { Calendar, Target, TrendingUp, Award, CheckCircle2, Zap } from 'lucide-react';

export default function TrainingPage() {
    const trainingPlans = [
        {
            id: '5k-beginner',
            title: '5K Beginner',
            description: 'Perfect for first-time runners. Get from couch to 5K in 8 weeks with our structured plan.',
            duration: '8 weeks',
            level: 'Beginner',
            daysPerWeek: '3-4 days',
            icon: Target,
            color: 'from-green-500 to-emerald-600',
            features: ['Walk-run intervals', 'Gradual progression', 'Rest day guidance', 'Nutrition tips'],
        },
        {
            id: '10k-intermediate',
            title: '10K Intermediate',
            description: 'Build endurance and speed for your first or fastest 10K race.',
            duration: '10 weeks',
            level: 'Intermediate',
            daysPerWeek: '4-5 days',
            icon: TrendingUp,
            color: 'from-blue-500 to-cyan-600',
            features: ['Tempo runs', 'Interval training', 'Long runs', 'Recovery protocols'],
        },
        {
            id: 'half-marathon',
            title: 'Half Marathon',
            description: 'Conquer 21.1K with confidence. Structured training for your half marathon goal.',
            duration: '12 weeks',
            level: 'Intermediate',
            daysPerWeek: '4-6 days',
            icon: Award,
            color: 'from-purple-500 to-pink-600',
            features: ['Progressive long runs', 'Speed work', 'Hill training', 'Race strategy'],
        },
        {
            id: 'marathon-advanced',
            title: 'Marathon Advanced',
            description: 'Elite-level training for experienced runners targeting a marathon PR.',
            duration: '16 weeks',
            level: 'Advanced',
            daysPerWeek: '5-6 days',
            icon: Zap,
            color: 'from-orange-500 to-red-600',
            features: ['High mileage weeks', 'Quality workouts', 'Taper strategy', 'Mental preparation'],
        },
        {
            id: 'triathlon-sprint',
            title: 'Sprint Triathlon',
            description: 'Master swim-bike-run with our comprehensive triathlon training program.',
            duration: '12 weeks',
            level: 'Intermediate',
            daysPerWeek: '5-6 days',
            icon: Target,
            color: 'from-teal-500 to-cyan-600',
            features: ['Swim technique', 'Bike endurance', 'Brick workouts', 'Transition practice'],
        },
        {
            id: 'ultra-marathon',
            title: 'Ultra Marathon',
            description: 'Prepare for distances beyond the marathon with specialized ultra training.',
            duration: '20 weeks',
            level: 'Advanced',
            daysPerWeek: '5-7 days',
            icon: Award,
            color: 'from-indigo-500 to-purple-600',
            features: ['Back-to-back long runs', 'Nutrition strategy', 'Mental toughness', 'Recovery focus'],
        },
    ];

    return (
        <div className="min-h-screen bg-warm-beige/30 text-charcoal">
            {/* Hero Section */}
            <section className="relative overflow-hidden border-b border-charcoal/10 bg-white pb-16 pt-12 md:pb-24 md:pt-20">
                <div className="absolute inset-0 -z-10 bg-grid-light opacity-60" />
                <div className="relative mx-auto max-w-7xl px-6">
                    <div className="text-center">
                        <h1 className="text-5xl font-bold tracking-tight text-charcoal sm:text-7xl lg:text-8xl">
                            Training <span className="font-handwriting text-primary">Plans</span>
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-xl text-charcoal/60">
                            Expert-designed training programs for every distance and fitness level. Built for the ones who show up.
                        </p>
                    </div>
                </div>
            </section>

            {/* Training Plans Grid */}
            <section className="px-6 py-16 md:py-24">
                <div className="mx-auto max-w-7xl">
                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        {trainingPlans.map((plan) => {
                            const Icon = plan.icon;
                            return (
                                <div
                                    key={plan.id}
                                    className="group relative overflow-hidden rounded-[2rem] border border-charcoal/10 bg-white p-8 shadow-2xl shadow-charcoal/5 transition-all hover:shadow-charcoal/10 hover:-translate-y-1"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-warm-beige/50">
                                            <Icon className="h-6 w-6 text-primary" />
                                        </div>
                                        <span className="text-xs font-bold uppercase tracking-widest text-charcoal/40">
                                            {plan.level}
                                        </span>
                                    </div>

                                    <h3 className="mt-8 text-2xl font-bold text-charcoal">{plan.title}</h3>
                                    <p className="mt-4 text-charcoal/60 leading-relaxed">
                                        {plan.description}
                                    </p>

                                    <div className="mt-8 space-y-4 border-t border-charcoal/5 pt-6">
                                        <div className="flex items-center gap-3 text-sm font-medium text-charcoal/70">
                                            <Calendar className="h-4 w-4 text-primary" />
                                            {plan.duration}
                                        </div>
                                        <div className="flex items-center gap-3 text-sm font-medium text-charcoal/70">
                                            <Target className="h-4 w-4 text-primary" />
                                            {plan.daysPerWeek}
                                        </div>
                                    </div>

                                    <div className="mt-8 space-y-3">
                                        {plan.features.map((feature, idx) => (
                                            <div key={idx} className="flex items-start gap-3 text-sm text-charcoal/60">
                                                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                                                {feature}
                                            </div>
                                        ))}
                                    </div>

                                    <button className="mt-10 w-full rounded-2xl bg-charcoal py-4 font-bold text-white transition-all hover:bg-primary active:scale-95">
                                        Start Training Plan
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="border-t border-charcoal/10 bg-white px-6 py-20 md:py-28">
                <div className="mx-auto max-w-7xl">
                    <div className="text-center">
                        <h2 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl lg:text-5xl">
                            What's Included in Every Plan
                        </h2>
                    </div>

                    <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            {
                                icon: Calendar,
                                title: 'Day-by-Day Schedule',
                                description: 'Detailed daily workouts with exact distances and paces',
                            },
                            {
                                icon: TrendingUp,
                                title: 'Progressive Overload',
                                description: 'Gradual increase in volume and intensity for safe adaptation',
                            },
                            {
                                icon: Award,
                                title: 'Expert Guidance',
                                description: 'Tips and advice from certified running coaches',
                            },
                            {
                                icon: Zap,
                                title: 'Flexibility',
                                description: 'Adaptable plans that fit your schedule and lifestyle',
                            },
                        ].map((feature, idx) => {
                            const Icon = feature.icon;
                            return (
                                <div key={idx} className="rounded-3xl border border-charcoal/10 p-8 hover:border-primary/20 hover:bg-warm-beige/20 transition-all">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-warm-beige/50">
                                        <Icon className="h-6 w-6 text-primary" />
                                    </div>
                                    <h3 className="mt-6 text-lg font-bold text-charcoal">
                                        {feature.title}
                                    </h3>
                                    <p className="mt-2 text-sm text-charcoal/60 leading-relaxed">
                                        {feature.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="px-6 py-20 md:py-28">
                <div className="mx-auto max-w-4xl rounded-[3rem] bg-charcoal p-12 text-center shadow-2xl md:p-20">
                    <div className="flex justify-center mb-8">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-xl">
                            <Zap className="h-8 w-8 text-primary" />
                        </div>
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight text-white md:text-5xl">
                        Ready to Start Training?
                    </h2>
                    <p className="mt-6 text-lg text-white/60">
                        Choose a plan that matches your goals and start your journey today.
                    </p>
                    <Link href="/events" className="mt-10 inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 font-bold text-charcoal transition-all hover:bg-warm-beige active:scale-95">
                        Browse Upcoming Events
                    </Link>
                </div>
            </section>
        </div>
    );
}
