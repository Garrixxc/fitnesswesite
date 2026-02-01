import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  // Middleware removed - admin check now happens in admin layout
  return NextResponse.next();
}

export const config = {
  matcher: [],
};
