import Link from 'next/link';
import { auth, signOut } from '@/auth';
import { MobileMenu } from './MobileMenu';
import { User, LogOut } from 'lucide-react';

// Force dynamic rendering to ensure session is always fresh
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function Navbar() {
  const session = await auth();
  const role = session?.user && (session.user as any).role;
  const userEmail = session?.user?.email?.toLowerCase().trim();
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();

  // Robust admin check: role-based OR email-based fallback (ensuring boolean)
  const isAdmin = !!(role === 'ADMIN' || (userEmail && userEmail === adminEmail));
  const isOrganizer = !!(role === 'ORGANIZER' || isAdmin);

  async function doSignOut() {
    'use server';
    await signOut({ redirectTo: '/' });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-charcoal/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="inline-flex items-center gap-2">
          {/* SVG remains same */}
          <svg width="30" height="30" viewBox="0 0 167 132" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
            <g transform="translate(0,132) scale(0.1,-0.1)" fill="currentColor" stroke="none">
              <path d="M1015 1124 c-34 -37 -34 -102 -1 -141 20 -23 32 -28 69 -28 80 0 128 75 93 143 -20 39 -44 52 -96 52 -31 0 -47 -6 -65 -26z" />
              <path d="M635 925 c-40 -43 -79 -88 -85 -101 -17 -30 -6 -54 24 -54 18 0 43 20 92 75 l68 74 45 -6 c25 -3 52 -9 59 -12 14 -8 -131 -227 -233 -351 l-62 -75 -169 -5 c-93 -3 -175 -9 -181 -13 -18 -11 -16 -44 3 -51 33 -13 351 -49 376 -43 15 4 67 45 116 92 49 47 92 85 95 85 17 0 179 -84 183 -95 3 -7 -20 -64 -51 -125 -62 -125 -68 -163 -24 -168 22 -3 32 6 61 50 81 123 148 246 148 270 0 33 -33 61 -133 113 -42 22 -77 43 -77 47 0 8 61 94 97 137 l22 26 44 -47 c28 -31 52 -48 67 -48 13 0 55 24 95 55 89 68 107 88 99 109 -11 29 -57 18 -120 -29 -32 -24 -62 -45 -65 -45 -4 0 -24 25 -45 55 -36 53 -96 109 -140 133 -12 6 -70 14 -129 18 l-107 7 -73 -78z" />
            </g>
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
          {/* ... other nav links stay same */}
          <Link href="/training" className="text-sm font-medium text-charcoal/80 transition-colors hover:text-charcoal">Training</Link>
          <Link href="/experts" className="text-sm font-medium text-charcoal/80 transition-colors hover:text-charcoal">Experts</Link>
          <Link href="/clubs" className="text-sm font-medium text-charcoal/80 transition-colors hover:text-charcoal">Clubs</Link>
          <Link href="/calculators" className="text-sm font-medium text-charcoal/80 transition-colors hover:text-charcoal">Calculators</Link>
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
            </>
          ) : (
            <form action={doSignOut} className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-charcoal/15 bg-light-grey px-3 py-2">
                <span className="text-sm font-medium text-charcoal">
                  {session.user.name ?? session.user.email?.split('@')[0]}
                </span>
              </div>
              {isOrganizer && (
                <Link
                  href="/events?tab=my-events"
                  className="rounded-full bg-warm-beige px-4 py-2 text-sm font-semibold text-charcoal hover:bg-warm-beige/80"
                >
                  Manage Events
                </Link>
              )}
              {isAdmin && (
                <Link
                  href="/admin"
                  className="rounded-full bg-charcoal/10 px-4 py-2 text-sm font-semibold text-charcoal hover:bg-charcoal/20"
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

        <MobileMenu
          session={session}
          isAdmin={isAdmin}
          isOrganizer={isOrganizer}
          signOutAction={doSignOut}
        />
      </div>
    </header>
  );
}
