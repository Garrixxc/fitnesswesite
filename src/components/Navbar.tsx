import Link from 'next/link';
import { auth, signOut } from '@/auth';
import { MobileMenu } from './MobileMenu';
import { User, LogOut } from 'lucide-react';

export async function Navbar() {
    const session = await auth();
    const isAdmin = session?.user?.email === process.env.ADMIN_EMAIL;

    async function doSignOut() {
        'use server';
        await signOut({ redirectTo: '/' });
    }

    return (
        <header className="sticky top-0 z-50 border-b border-white/10 bg-[#020617]/80 backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                {/* Logo */}
                <Link href="/" className="inline-flex items-center gap-2">
                    <span className="font-heading text-xl font-bold tracking-tight text-white">
                        Fitness<span className="text-primary-300">Hub</span>
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden items-center gap-8 md:flex">
                    <Link
                        href="/events"
                        className="text-sm font-medium text-white/80 transition-colors hover:text-white"
                    >
                        Events
                    </Link>
                    <Link
                        href="/training"
                        className="text-sm font-medium text-white/80 transition-colors hover:text-white"
                    >
                        Training
                    </Link>
                    <Link
                        href="/experts"
                        className="text-sm font-medium text-white/80 transition-colors hover:text-white"
                    >
                        Experts
                    </Link>
                    <Link
                        href="/clubs"
                        className="text-sm font-medium text-white/80 transition-colors hover:text-white"
                    >
                        Clubs
                    </Link>
                </nav>

                {/* Desktop Auth */}
                <div className="hidden items-center gap-3 md:flex">
                    {!session?.user ? (
                        <>
                            <Link href="/signin" className="btn-ghost text-sm">
                                Sign In
                            </Link>
                            {isAdmin && (
                                <Link href="/admin" className="btn-primary text-sm">
                                    Admin
                                </Link>
                            )}
                        </>
                    ) : (
                        <form action={doSignOut} className="flex items-center gap-3">
                            {/* User greeting with indicator */}
                            <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2">
                                <div className="h-2 w-2 rounded-full bg-primary-400 animate-pulse" />
                                <span className="text-sm font-medium text-white">
                                    {session.user.name ?? session.user.email?.split('@')[0]}
                                </span>
                            </div>

                            {/* Admin Button - Only for admin */}
                            {isAdmin && (
                                <Link href="/admin" className="btn-accent text-sm">
                                    Admin
                                </Link>
                            )}

                            {/* Profile Button */}
                            <Link
                                href="/profile"
                                className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10"
                            >
                                <User className="h-4 w-4" />
                                Profile
                            </Link>

                            {/* Sign out */}
                            <button
                                className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400"
                                type="submit"
                            >
                                <LogOut className="h-4 w-4" />
                                Sign Out
                            </button>
                        </form>
                    )}
                </div>

                {/* Mobile Menu */}
                <MobileMenu session={session} isAdmin={isAdmin} signOutAction={doSignOut} />
            </div>
        </header>
    );
}
