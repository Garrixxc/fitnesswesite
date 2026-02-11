'use client';

import Link from 'next/link';
import { Menu, X, User, LogOut } from 'lucide-react';
import { useState } from 'react';
import type { Session } from 'next-auth';

interface MobileMenuProps {
  session: Session | null;
  isAdmin: boolean;
  isOrganizer: boolean;
  signOutAction: () => Promise<void>;
}

export function MobileMenu({ session, isAdmin, isOrganizer, signOutAction }: MobileMenuProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="rounded-lg p-2 text-charcoal/80 transition-colors hover:bg-light-grey hover:text-charcoal md:hidden"
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {mobileMenuOpen && (
        <div className="fixed inset-0 top-[65px] z-40 md:hidden">
          <div
            className="absolute inset-0 bg-charcoal/20 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative border-t border-charcoal/10 bg-white">
            <nav className="flex flex-col space-y-1 px-6 py-4">
              <Link
                href="/events"
                className="rounded-lg px-4 py-3 text-sm font-medium text-charcoal/80 transition-colors hover:bg-light-grey hover:text-charcoal"
                onClick={() => setMobileMenuOpen(false)}
              >
                Events
              </Link>
              <Link
                href="/training"
                className="rounded-lg px-4 py-3 text-sm font-medium text-charcoal/80 transition-colors hover:bg-light-grey hover:text-charcoal"
                onClick={() => setMobileMenuOpen(false)}
              >
                Training
              </Link>
              <Link
                href="/experts"
                className="rounded-lg px-4 py-3 text-sm font-medium text-charcoal/80 transition-colors hover:bg-light-grey hover:text-charcoal"
                onClick={() => setMobileMenuOpen(false)}
              >
                Experts
              </Link>
              <Link
                href="/clubs"
                className="rounded-lg px-4 py-3 text-sm font-medium text-charcoal/80 transition-colors hover:bg-light-grey hover:text-charcoal"
                onClick={() => setMobileMenuOpen(false)}
              >
                Clubs
              </Link>
              <Link
                href="/calculators"
                className="rounded-lg px-4 py-3 text-sm font-medium text-charcoal/80 transition-colors hover:bg-light-grey hover:text-charcoal"
                onClick={() => setMobileMenuOpen(false)}
              >
                Calculators
              </Link>

              <div className="border-t border-charcoal/10 pt-4">
                {!session?.user ? (
                  <>
                    <Link
                      href="/signin"
                      className="block rounded-lg px-4 py-3 text-sm font-medium text-charcoal/80 hover:bg-light-grey hover:text-charcoal"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        className="mt-2 block rounded-full bg-charcoal px-4 py-3 text-center text-sm font-semibold text-white"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Admin
                      </Link>
                    )}
                  </>
                ) : (
                  <>
                    <div className="mb-3 flex items-center gap-2 rounded-lg border border-charcoal/15 bg-light-grey px-4 py-3">
                      <span className="text-sm font-medium text-charcoal">
                        {session.user.name ?? session.user.email?.split('@')[0]}
                      </span>
                    </div>
                    {isOrganizer && (
                      <Link
                        href="/events?tab=my-events"
                        className="mb-2 block rounded-full bg-warm-beige px-4 py-3 text-center text-sm font-semibold text-charcoal"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Manage Events
                      </Link>
                    )}
                    {isAdmin && (
                      <Link
                        href="/admin"
                        className="mb-2 block rounded-full bg-charcoal/10 px-4 py-3 text-center text-sm font-semibold text-charcoal hover:bg-charcoal/20"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <Link
                      href="/profile"
                      className="mb-2 flex items-center justify-center gap-2 rounded-lg border border-charcoal/10 bg-white px-4 py-3 text-sm font-medium text-charcoal hover:bg-light-grey"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </Link>
                    <form action={signOutAction}>
                      <button
                        type="submit"
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-charcoal/10 bg-white px-4 py-3 text-sm font-medium text-charcoal hover:bg-red-50 hover:text-red-700"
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
