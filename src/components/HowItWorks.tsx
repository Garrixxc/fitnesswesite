export function HowItWorks() {
    const steps = [
        {
            number: 1,
            title: 'Browse Events',
            description: 'Discover events by sport, location, or date. Filter to find the perfect match for your fitness goals.',
            gradient: 'from-primary to-primary-600',
        },
        {
            number: 2,
            title: 'Register & Pay',
            description: 'Choose your distance, fill in your details, and complete secure payment in minutes.',
            gradient: 'from-accent to-accent-600',
        },
        {
            number: 3,
            title: 'Show Up & Perform',
            description: 'Receive your confirmation, collect your bib, and crush your goals on race day!',
            gradient: 'from-primary-400 to-accent-400',
        },
    ];

    return (
        <section className="border-t border-white/10 bg-gradient-to-b from-[#020617] to-[#0B1120]">
            <div className="mx-auto max-w-7xl px-6 py-20">
                <div className="mb-16 text-center">
                    <h2 className="font-heading text-4xl font-bold text-white md:text-5xl">
                        How It Works
                    </h2>
                    <p className="mt-4 text-lg text-[#9CA3AF]">
                        Get started in 3 simple steps
                    </p>
                </div>

                <div className="grid gap-12 md:grid-cols-3">
                    {steps.map((step, index) => (
                        <div
                            key={step.number}
                            className="group relative text-center animate-fade-in"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            {/* Connecting line (hidden on mobile) */}
                            {index < steps.length - 1 && (
                                <div className="absolute left-1/2 top-8 hidden h-0.5 w-full bg-gradient-to-r from-primary/30 to-transparent md:block" />
                            )}

                            {/* Number circle */}
                            <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center">
                                <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${step.gradient} opacity-20 blur-xl transition-all duration-300 group-hover:opacity-40 group-hover:blur-2xl`} />
                                <div className={`relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${step.gradient} font-heading text-2xl font-bold text-white shadow-brand transition-transform duration-300 group-hover:scale-110`}>
                                    {step.number}
                                </div>
                            </div>

                            {/* Content */}
                            <h3 className="font-heading text-xl font-bold text-white md:text-2xl">
                                {step.title}
                            </h3>
                            <p className="mt-3 text-[#9CA3AF]">
                                {step.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
