'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';

const NAV_LINKS = [
    { name: 'Events', href: '/events' },
    { name: 'Training', href: '/training' },
    { name: 'Workouts', href: '/workouts' },
    { name: 'Experts', href: '/experts' },
    { name: 'Clubs', href: '/clubs' },
    { name: 'Calculators', href: '/calculators' },
];

export function NavLinks() {
    const pathname = usePathname();

    return (
        <nav className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));

                return (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={`relative py-1 text-sm font-medium transition-colors hover:text-charcoal ${isActive ? 'text-charcoal' : 'text-charcoal/60'
                            }`}
                    >
                        {link.name}
                        {isActive && (
                            <motion.div
                                layoutId="nav-underline"
                                className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-charcoal"
                                initial={false}
                                transition={{
                                    type: "spring",
                                    stiffness: 380,
                                    damping: 30
                                }}
                            />
                        )}

                        {/* Subtle sport-themed "running" dot animation on hover for non-active links */}
                        {!isActive && (
                            <motion.div
                                className="absolute -bottom-1 left-0 h-0.5 rounded-full bg-charcoal/20"
                                initial={{ width: 0 }}
                                whileHover={{ width: '100%' }}
                                transition={{ duration: 0.2 }}
                            />
                        )}
                    </Link>
                );
            })}
        </nav>
    );
}
