import Link from 'next/link';
import Image from 'next/image';
import { Sport } from '@/generated/client';

const sportData = [
    {
        sport: Sport.RUN,
        label: 'Running',
        image: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=2370&auto=format&fit=crop',
        gradient: 'from-accent/80 to-accent/40',
    },
    {
        sport: Sport.CYCLING,
        label: 'Cycling',
        image: 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?q=80&w=2370&auto=format&fit=crop',
        gradient: 'from-primary/80 to-primary/40',
    },
    {
        sport: Sport.SWIM,
        label: 'Swimming',
        image: 'https://images.unsplash.com/photo-1519315901367-f34ff9154487?q=80&w=2370&auto=format&fit=crop',
        gradient: 'from-primary-400/80 to-primary-300/40',
    },
    {
        sport: Sport.TRIATHLON,
        label: 'Triathlon',
        image: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?q=80&w=2370&auto=format&fit=crop',
        gradient: 'from-accent-400/80 to-primary/40',
    },
    {
        sport: Sport.TREK,
        label: 'Trekking',
        image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?q=80&w=2370&auto=format&fit=crop',
        gradient: 'from-primary-500/80 to-primary-600/40',
    },
    {
        sport: Sport.OTHER,
        label: 'Other Sports',
        image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=2370&auto=format&fit=crop',
        gradient: 'from-muted/80 to-muted/40',
    },
];

export function Categories() {
    return (
        <section className="border-t border-white/10 bg-[#0B1120]/50">
            <div className="mx-auto max-w-7xl px-6 py-20">
                <div className="mb-12 text-center">
                    <h2 className="font-heading text-4xl font-bold text-white md:text-5xl">
                        Choose Your Sport
                    </h2>
                    <p className="mt-4 text-lg text-[#9CA3AF]">
                        Find events tailored to your passion
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                    {sportData.map((item, index) => (
                        <Link
                            key={item.sport}
                            href={`/events?sport=${item.sport}`}
                            className="group relative overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0B1120] transition-all duration-300 hover:border-primary/30 hover:shadow-card-hover hover:-translate-y-1 animate-fade-in"
                            style={{ animationDelay: `${index * 0.05}s` }}
                        >
                            {/* Background Image */}
                            <div className="relative aspect-square">
                                <Image
                                    src={item.image}
                                    alt={item.label}
                                    fill
                                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 16vw"
                                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                                {/* Gradient overlay */}
                                <div className={`absolute inset-0 bg-gradient-to-t ${item.gradient} transition-opacity duration-300 group-hover:opacity-90`} />
                            </div>

                            {/* Label */}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-center">
                                    <div className="font-heading text-lg font-bold text-white md:text-xl drop-shadow-lg">
                                        {item.label}
                                    </div>
                                </div>
                            </div>

                            {/* Hover glow effect */}
                            <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-gradient-to-t from-primary/20 to-transparent" />
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
