'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { signOut } from 'next-auth/react';
import {
    Menu,
    X,
    LayoutDashboard,
    Calendar,
    Award,
    Building2,
    Settings,
    LogOut,
    Home,
    Activity,
    Trophy,
} from 'lucide-react';

const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Events', href: '/admin/events', icon: Calendar },
    { name: 'Scrape Runs', href: '/admin/scrape-runs', icon: Activity },
    { name: 'League', href: '/admin/league', icon: Trophy },
    { name: 'Experts', href: '/admin/experts', icon: Award },
    { name: 'Clubs', href: '/admin/clubs', icon: Building2 },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export function AdminMobileNav() {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    const handleSignOut = async () => {
        await signOut({ callbackUrl: '/' });
    };

    return (
        <>
            {/* Mobile menu button - only visible on mobile */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="rounded-lg p-2 text-charcoal transition-colors hover:bg-light-grey md:hidden"
                aria-label="Toggle menu"
            >
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

            {/* Mobile drawer */}
            {isOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-charcoal/50 backdrop-blur-sm"
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Drawer */}
                    <nav className="absolute left-0 top-0 h-full w-64 bg-white shadow-xl">
                        {/* Header */}
                        <div className="flex h-16 items-center justify-between border-b border-charcoal/10 px-4">
                            <Link href="/admin" className="flex items-center gap-2" onClick={() => setIsOpen(false)}>
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-charcoal">
                                    <span className="font-heading text-lg font-bold text-white">A</span>
                                </div>
                                <span className="font-heading text-xl font-bold text-charcoal">AthleteCult</span>
                            </Link>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="rounded-lg p-2 text-charcoal/60 hover:bg-light-grey hover:text-charcoal"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Navigation Links */}
                        <div className="space-y-1 p-4">
                            {navigation.map((item) => {
                                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                                const Icon = item.icon;

                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        onClick={() => setIsOpen(false)}
                                        className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${isActive
                                                ? 'bg-charcoal/10 text-charcoal'
                                                : 'text-charcoal/70 hover:bg-charcoal/5 hover:text-charcoal'
                                            }`}
                                    >
                                        <Icon className={`h-5 w-5 ${isActive ? 'text-charcoal' : 'text-charcoal/60'}`} />
                                        <span>{item.name}</span>
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Bottom Actions */}
                        <div className="absolute bottom-0 left-0 right-0 space-y-2 border-t border-charcoal/10 p-4">
                            <Link
                                href="/"
                                onClick={() => setIsOpen(false)}
                                className="flex w-full items-center gap-3 rounded-xl border border-charcoal/10 px-4 py-3 text-sm font-medium text-charcoal/70 transition-colors hover:bg-light-grey hover:text-charcoal"
                            >
                                <Home className="h-5 w-5" />
                                <span>Back to Site</span>
                            </Link>
                            <button
                                onClick={handleSignOut}
                                className="flex w-full items-center gap-3 rounded-xl border border-charcoal/10 px-4 py-3 text-sm font-medium text-charcoal/70 transition-colors hover:bg-red-50 hover:text-red-700"
                            >
                                <LogOut className="h-5 w-5" />
                                <span>Sign Out</span>
                            </button>
                        </div>
                    </nav>
                </div>
            )}
        </>
    );
}
