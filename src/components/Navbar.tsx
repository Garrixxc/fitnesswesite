'use client';

import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export function Navbar() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

                {/* Desktop Auth (placeholder - will be replaced with actual auth component) */}
                <div className="hidden items-center gap-4 md:flex">
                    <Link href="/signin" className="btn-ghost text-sm">
                        Sign In
                    </Link>
                    <Link href="/admin" className="btn-primary text-sm">
                        Admin
                    </Link>
                </div>

                {/* Mobile Menu Button */}
                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="md:hidden rounded-lg p-2 text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                    aria-label="Toggle menu"
                >
                    {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="border-t border-white/10 bg-[#0B1120] md:hidden">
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
                        <div className="border-t border-white/10 pt-4">
                            <Link
                                href="/signin"
                                className="block rounded-lg px-4 py-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Sign In
                            </Link>
                            <Link
                                href="/admin"
                                className="mt-2 block rounded-xl bg-primary px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-primary/90"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Admin
                            </Link>
                        </div>
                    </nav>
                </div>
            )}
        </header>
    );
}
