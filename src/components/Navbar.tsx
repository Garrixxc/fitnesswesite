import Link from 'next/link';
import { auth, signOut } from '@/auth';
import { MobileMenu } from './MobileMenu';
import { User, LogOut } from 'lucide-react';

// Force dynamic rendering to ensure session is always fresh
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function Navbar() {
  const session = await auth();
  const isAdmin = session?.user?.email === process.env.ADMIN_EMAIL;

  async function doSignOut() {
    'use server';
    await signOut({ redirectTo: '/' });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-charcoal/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="inline-flex items-center gap-2">
          <svg width="30" height="30" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
            <circle cx="40" cy="10" r="5" fill="currentColor" />
            <line x1="36" y1="18" x2="26" y2="34" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
            <polyline points="20,28 34,22 46,16" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="34" y1="22" x2="22" y2="18" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
            <polyline points="26,34 38,44 50,40" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="26,34 16,46 6,52" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-xl font-bold tracking-tight text-charcoal">
            Athlete<span className="font-handwriting text-2xl">Cult</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="/events"
            className="text-sm font-medium text-charcoal/80 transition-colors hover:text-charcoal"
          >
            Events
          </Link>
          <Link
            href="/training"
            className="text-sm font-medium text-charcoal/80 transition-colors hover:text-charcoal"
          >
            Training
          </Link>
          <Link
            href="/experts"
            className="text-sm font-medium text-charcoal/80 transition-colors hover:text-charcoal"
          >
            Experts
          </Link>
          <Link
            href="/clubs"
            className="text-sm font-medium text-charcoal/80 transition-colors hover:text-charcoal"
          >
            Clubs
          </Link>
          <Link
            href="/calculators"
            className="text-sm font-medium text-charcoal/80 transition-colors hover:text-charcoal"
          >
            Calculators
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!session?.user ? (
            <>
              <Link
                href="/signin"
                className="rounded-full border border-charcoal/20 bg-transparent px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-light-grey"
              >
                Sign In
              </Link>
              <Link href="/events" className="btn-primary-ac text-sm">
                Browse Events
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="rounded-full bg-charcoal/10 px-4 py-2 text-sm font-semibold text-charcoal hover:bg-charcoal/20"
                >
                  Admin
                </Link>
              )}
            </>
          ) : (
            <form action={doSignOut} className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-charcoal/15 bg-light-grey px-3 py-2">
                <span className="text-sm font-medium text-charcoal">
                  {session.user.name ?? session.user.email?.split('@')[0]}
                </span>
              </div>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="rounded-full bg-warm-beige px-4 py-2 text-sm font-semibold text-charcoal hover:bg-warm-beige/80"
                >
                  Admin
                </Link>
              )}
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-full border border-charcoal/15 bg-white px-3 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-light-grey"
              >
                <User className="h-4 w-4" />
                Profile
              </Link>
              <button
                type="submit"
                className="flex items-center gap-2 rounded-full border border-charcoal/15 bg-white px-3 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-red-50 hover:border-red-200 hover:text-red-700"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </form>
          )}
        </div>

        <MobileMenu session={session} isAdmin={isAdmin} signOutAction={doSignOut} />
      </div>
    </header>
  );
}
