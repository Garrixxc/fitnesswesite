'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Calendar,
    Users,
    Building2,
    Award,
    Settings,
    ChevronRight,
} from 'lucide-react';

const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Events', href: '/admin/events', icon: Calendar },
    { name: 'Experts', href: '/admin/experts', icon: Award },
    { name: 'Clubs', href: '/admin/clubs', icon: Building2 },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export function AdminSidebar() {
    const pathname = usePathname();

    return (
        <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-card-border bg-[#0B1120]">
            {/* Logo */}
            <div className="flex h-16 items-center border-b border-card-border px-6">
                <Link href="/admin" className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
                        <span className="font-heading text-lg font-bold text-white">F</span>
                    </div>
                    <span className="font-heading text-xl font-bold text-white">FitnessHub</span>
                </Link>
            </div>

            {/* Navigation */}
            <nav className="space-y-1 p-4">
                {navigation.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`
                group flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all
                ${isActive
                                    ? 'bg-primary/20 text-primary-300 shadow-lg shadow-primary/10'
                                    : 'text-text-muted hover:bg-card-bg hover:text-text'
                                }
              `}
                        >
                            <div className="flex items-center gap-3">
                                <Icon className={`h-5 w-5 ${isActive ? 'text-primary-300' : 'text-text-muted'}`} />
                                <span>{item.name}</span>
                            </div>
                            {isActive && <ChevronRight className="h-4 w-4 text-primary-300" />}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="absolute bottom-0 left-0 right-0 border-t border-card-border p-4">
                <div className="rounded-xl bg-card-bg p-4">
                    <p className="text-xs font-medium text-text-muted">Admin Panel</p>
                    <p className="mt-1 text-sm font-semibold text-white">FitnessHub v1.0</p>
                </div>
            </div>
        </aside>
    );
}
