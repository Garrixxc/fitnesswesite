import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const host = request.headers.get('host');
  const url = request.nextUrl.clone();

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

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
