import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
    LayoutDashboard,
    Calendar,
    Users,
    Building2,
    LogOut,
    Menu,
    Ticket
} from 'lucide-react';

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    console.log('[ADMIN LAYOUT] Starting admin layout check');
    const session = await auth();
    console.log('[ADMIN LAYOUT] Session:', {
        hasSession: !!session,
        hasUser: !!session?.user,
        userEmail: session?.user?.email,
        userName: session?.user?.name,
    });

    // Check if user is logged in
    if (!session?.user) {
        console.log('[ADMIN LAYOUT] No session.user, redirecting to signin');
        redirect('/signin?callbackUrl=/admin');
    }

    // Check admin access
    const adminEmail = process.env.ADMIN_EMAIL;
    const isAdmin = session.user.email === adminEmail;

    console.log('[ADMIN LAYOUT] Admin check:', {
        userEmail: session.user.email,
        adminEmail: adminEmail,
        isAdmin: isAdmin,
    });

    if (!isAdmin) {
        console.log('[ADMIN LAYOUT] Not admin, redirecting to home');
        redirect('/');
    }

    console.log('[ADMIN LAYOUT] Admin check passed, rendering layout');

    const navItems = [
        { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
        { href: '/admin/events', icon: Calendar, label: 'Events' },
        { href: '/admin/experts', icon: Users, label: 'Experts' },
        { href: '/admin/clubs', icon: Building2, label: 'Clubs' },
        { href: '/admin/discount-codes', icon: Ticket, label: 'Discount Codes' },
    ];

    return (
        <div className="min-h-screen bg-[rgb(9,15,25)]">
            {/* Sidebar */}
            <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-white/10 bg-[rgb(15,23,42)]">
                <div className="flex h-full flex-col">
                    {/* Logo */}
                    <div className="flex h-16 items-center border-b border-white/10 px-6">
                        <Link href="/admin" className="text-xl font-bold text-white">
                            Admin Panel
                        </Link>
                    </div>

                    {/* User Info */}
                    <div className="border-b border-white/10 p-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-sm font-semibold text-white">
                                {session.user.name?.charAt(0) || 'A'}
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <p className="truncate text-sm font-medium text-white">
                                    {session.user.name || 'Admin'}
                                </p>
                                <p className="truncate text-xs text-gray-400">
                                    {session.user.email}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 space-y-1 p-4">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-white/5 hover:text-white"
                            >
                                <item.icon className="h-5 w-5" />
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Logout */}
                    <div className="border-t border-white/10 p-4">
                        <Link
                            href="/"
                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-white/5 hover:text-white"
                        >
                            <LogOut className="h-5 w-5" />
                            Back to Site
                        </Link>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="pl-64">
                <div className="min-h-screen p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
