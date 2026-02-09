import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authEdge } from '@/auth.edge';

export async function middleware(request: NextRequest) {
  const host = request.headers.get('host');
  const url = request.nextUrl.clone();
  const pathname = url.pathname;

  // Enforce athletecult.com or www.athletecult.com in production
  // Allow localhost for development
  if (
    process.env.NODE_ENV === 'production' &&
    host &&
    host !== 'athletecult.com' &&
    host !== 'www.athletecult.com' &&
    !host.includes('localhost') &&
    !host.includes('127.0.0.1')
  ) {
    url.host = 'athletecult.com';
    url.protocol = 'https';
    return NextResponse.redirect(url, 301);
  }

  // Check authentication status using edge-compatible auth
  const session = await authEdge();

  // Redirect authenticated users away from sign-in page
  if (pathname === '/signin' && session?.user) {
    const callbackUrl = url.searchParams.get('callbackUrl') || '/';
    const redirectUrl = new URL(callbackUrl, request.url);
    return NextResponse.redirect(redirectUrl);
  }

  // Protected routes that require authentication
  const protectedRoutes = ['/training', '/calculators', '/profile'];

  // Check if current path is protected
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  if (isProtectedRoute) {
    if (!session?.user) {
      // Redirect to sign-in with callback URL
      const signInUrl = new URL('/signin', request.url);
      signInUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(signInUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
