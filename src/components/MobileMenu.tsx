'use client';

import Link from 'next/link';
import { Menu, X, User, LogOut } from 'lucide-react';
import { useState } from 'react';
import type { Session } from 'next-auth';

interface MobileMenuProps {
    session: Session | null;
    isAdmin: boolean;
    signOutAction: () => Promise<void>;
}

export function MobileMenu({ session, isAdmin, signOutAction }: MobileMenuProps) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden rounded-lg p-2 text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                aria-label="Toggle menu"
            >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 top-[73px] z-40 md:hidden">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setMobileMenuOpen(false)}
                    />

                    {/* Menu Content */}
                    <div className="relative border-t border-white/10 bg-[#0B1120]">
                        <nav className="flex flex-col space-y-1 px-6 py-4">
                            <Link
                                href="/events"
                                className="rounded-lg px-4 py-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Events
                            </Link>
                            <Link
                                href="/training"
                                className="rounded-lg px-4 py-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Training
                            </Link>
                            <Link
                                href="/experts"
                                className="rounded-lg px-4 py-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Experts
                            </Link>
                            <Link
                                href="/clubs"
                                className="rounded-lg px-4 py-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Clubs
                            </Link>

                            {/* Auth Section */}
                            <div className="border-t border-white/10 pt-4">
                                {!session?.user ? (
                                    <>
                                        <Link
                                            href="/signin"
                                            className="block rounded-lg px-4 py-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                                            onClick={() => setMobileMenuOpen(false)}
                                        >
                                            Sign In
                                        </Link>
                                        {isAdmin && (
                                            <Link
                                                href="/admin"
                                                className="mt-2 block rounded-xl bg-primary px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-primary/90"
                                                onClick={() => setMobileMenuOpen(false)}
                                            >
                                                Admin
                                            </Link>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        {/* User Info */}
                                        <div className="mb-3 flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-3">
                                            <div className="h-2 w-2 rounded-full bg-primary-400 animate-pulse" />
                                            <span className="text-sm font-medium text-white">
                                                {session.user.name ?? session.user.email?.split('@')[0]}
                                            </span>
                                        </div>

                                        {/* Admin Button */}
                                        {isAdmin && (
                                            <Link
                                                href="/admin"
                                                className="mb-2 block rounded-xl bg-accent px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-accent/90"
                                                onClick={() => setMobileMenuOpen(false)}
                                            >
                                                Admin
                                            </Link>
                                        )}

                                        {/* Profile Button */}
                                        <Link
                                            href="/profile"
                                            className="mb-2 flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
                                            onClick={() => setMobileMenuOpen(false)}
                                        >
                                            <User className="h-4 w-4" />
                                            Profile
                                        </Link>

                                        {/* Sign Out Button */}
                                        <form action={signOutAction}>
                                            <button
                                                type="submit"
                                                className="w-full flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400"
                                                onClick={() => setMobileMenuOpen(false)}
                                            >
                                                <LogOut className="h-4 w-4" />
                                                Sign Out
                                            </button>
                                        </form>
                                    </>
                                )}
                            </div>
                        </nav>
                    </div>
                </div>
            )}
        </>
    );
}
