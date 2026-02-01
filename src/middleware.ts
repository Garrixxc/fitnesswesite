import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/auth';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect /admin routes
  if (pathname.startsWith('/admin')) {
    const session = await auth();

    // Check if user is logged in
    if (!session?.user?.email) {
      return NextResponse.redirect(new URL('/signin?callbackUrl=/admin', request.url));
    }

    // Check if user email matches ADMIN_EMAIL
    const adminEmail = process.env.ADMIN_EMAIL;
    if (!adminEmail) {
      console.error('ADMIN_EMAIL environment variable not set!');
      return NextResponse.redirect(new URL('/', request.url));
    }

    if (session.user.email !== adminEmail) {
      // User is logged in but not admin - redirect to home
      return NextResponse.redirect(new URL('/', request.url));
    }

    // User is admin, allow access
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
