'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Calendar,
    Users,
    ChevronRight,
    LogOut,
} from 'lucide-react';
import { signOut } from 'next-auth/react';

const navigation = [
    { name: 'Dashboard', href: '/manage', icon: LayoutDashboard },
    { name: 'My Events', href: '/manage/events', icon: Calendar },
    { name: 'Registrations', href: '/manage/registrations', icon: Users },
];

export function ManageSidebar() {
    const pathname = usePathname();

    return (
        <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-charcoal/10 bg-white md:block">
            <div className="flex h-16 items-center border-b border-charcoal/10 px-6">
                <Link href="/" className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                        <span className="font-heading text-lg font-bold text-white">A</span>
                    </div>
                    <span className="font-heading text-xl font-bold text-charcoal">AthleteCult</span>
                </Link>
            </div>

            <div className="flex flex-col h-[calc(100vh-64px)] justify-between">
                <nav className="space-y-1 p-4">
                    <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-charcoal/40">
                        Organizer Tools
                    </p>
                    {navigation.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`group flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all ${isActive
                                    ? 'bg-primary/10 text-primary'
                                    : 'text-charcoal/70 hover:bg-charcoal/5 hover:text-charcoal'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <Icon className={`h-5 w-5 ${isActive ? 'text-primary' : 'text-charcoal/60'}`} />
                                    <span>{item.name}</span>
                                </div>
                                {isActive && <ChevronRight className="h-4 w-4 text-primary" />}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-charcoal/10">
                    <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 transition-all hover:bg-red-50"
                    >
                        <LogOut className="h-5 w-5" />
                        <span>Sign Out</span>
                    </button>
                    <div className="mt-4 rounded-xl bg-light-grey/80 p-4">
                        <p className="text-xs font-medium text-charcoal/60">Organizer Mode</p>
                        <p className="mt-1 text-sm font-semibold text-charcoal truncate">Manage your events</p>
                    </div>
                </div>
            </div>
        </aside>
    );
}
