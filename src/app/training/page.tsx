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
        <div className="min-h-screen bg-brand-background">
            {/* Hero Section */}
            <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-primary/10 via-transparent to-accent/5 px-6 py-20">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(15,118,110,0.15),transparent_50%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(249,115,22,0.1),transparent_50%)]" />

                <div className="relative mx-auto max-w-7xl">
                    <div className="text-center">
                        <h1 className="font-heading text-5xl font-bold text-white sm:text-6xl lg:text-7xl">
                            Training <span className="text-gradient-brand">Plans</span>
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-xl text-text-muted">
                            Expert-designed training programs for every distance and fitness level. From 5K to ultra marathons.
                        </p>
                    </div>
                </div>
            </section>

            {/* Training Plans Grid */}
            <section className="px-6 py-16">
                <div className="mx-auto max-w-7xl">
                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        {trainingPlans.map((plan) => {
                            const Icon = plan.icon;
                            return (
                                <div
                                    key={plan.id}
                                    className="group card-glass overflow-hidden transition-all hover:scale-[1.02] hover:shadow-card-hover"
                                >
                                    {/* Gradient Header */}
                                    <div className={`relative h-32 bg-gradient-to-br ${plan.color} p-6`}>
                                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_70%)]" />
                                        <div className="relative flex h-full items-center justify-between">
                                            <div>
                                                <div className="inline-flex items-center gap-2 rounded-lg bg-black/30 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                                                    {plan.level}
                                                </div>
                                            </div>
                                            <Icon className="h-12 w-12 text-white/80" />
                                        </div>
                                    </div>

                                    <div className="p-6">
                                        {/* Title */}
                                        <h3 className="font-heading text-2xl font-bold text-white group-hover:text-primary-300 transition-colors">
                                            {plan.title}
                                        </h3>

                                        {/* Description */}
                                        <p className="mt-3 text-sm text-text-muted">
                                            {plan.description}
                                        </p>

                                        {/* Plan Details */}
                                        <div className="mt-6 space-y-2 border-t border-white/10 pt-4">
                                            <div className="flex items-center gap-2 text-sm text-text-muted">
                                                <Calendar className="h-4 w-4 text-primary-300" />
                                                <span className="font-medium text-white">{plan.duration}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-text-muted">
                                                <Target className="h-4 w-4 text-primary-300" />
                                                <span className="font-medium text-white">{plan.daysPerWeek}</span>
                                            </div>
                                        </div>

                                        {/* Features */}
                                        <div className="mt-4 space-y-2">
                                            {plan.features.map((feature, idx) => (
                                                <div key={idx} className="flex items-start gap-2 text-sm text-text-muted">
                                                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary-300" />
                                                    {feature}
                                                </div>
                                            ))}
                                        </div>

                                        {/* CTA Button */}
                                        <button className="btn-primary mt-6 w-full text-sm">
                                            View Plan
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="border-t border-white/10 px-6 py-16">
                <div className="mx-auto max-w-7xl">
                    <div className="text-center">
                        <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
                            What's Included in Every Plan
                        </h2>
                        <p className="mx-auto mt-4 max-w-2xl text-lg text-text-muted">
                            All our training plans are designed by certified coaches and include:
                        </p>
                    </div>

                    <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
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
                                <div key={idx} className="card-glass p-6 text-center">
                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                                        <Icon className="h-6 w-6 text-primary-300" />
                                    </div>
                                    <h3 className="mt-4 font-heading text-lg font-semibold text-white">
                                        {feature.title}
                                    </h3>
                                    <p className="mt-2 text-sm text-text-muted">
                                        {feature.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="border-t border-white/10 px-6 py-16">
                <div className="mx-auto max-w-4xl text-center">
                    <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
                        Ready to Start Training?
                    </h2>
                    <p className="mt-4 text-lg text-text-muted">
                        Choose a plan that matches your goals and start your journey today.
                    </p>
                    <Link href="/events" className="btn-primary mt-8 inline-block">
                        Browse Events
                    </Link>
                </div>
            </section>
        </div>
    );
}
