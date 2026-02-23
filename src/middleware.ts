import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// ── Security Headers ────────────────────────────────────────────────────────
// Content-Security-Policy: allow self, Google OAuth, Pexels videos/images,
// Vercel analytics, and the Cloudflare Turnstile widget.
const CSP = [
  "default-src 'self'",
  // Scripts: self + Next.js inline chunks + Turnstile + Vercel analytics
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://va.vercel-scripts.com",
  // Styles: self + inline (Tailwind purge keeps this safe; no external stylesheets)
  "style-src 'self' 'unsafe-inline'",
  // Images: self + S3 + Google avatars + Unsplash + Pexels images + data URIs
  "img-src 'self' data: blob: https://fitnesshub-uploads.s3.us-west-2.amazonaws.com https://lh3.googleusercontent.com https://images.unsplash.com https://images.pexels.com",
  // Media: Pexels video CDN
  "media-src 'self' https://videos.pexels.com",
  // Frames: Cloudflare Turnstile iframe only
  "frame-src https://challenges.cloudflare.com",
  // Connect: self + Vercel analytics endpoint
  "connect-src 'self' https://va.vercel-scripts.com https://vitals.vercel-insights.com",
  // Fonts: self
  "font-src 'self'",
  // Explicitly block object/embed
  "object-src 'none'",
  // Block base tag hijacking
  "base-uri 'self'",
  // Require HTTPS for all navigations in production
  process.env.NODE_ENV === 'production' ? "upgrade-insecure-requests" : "",
].filter(Boolean).join('; ');

function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('Content-Security-Policy', CSP);
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
  );
  // HSTS — only in production; 1 year, include subdomains
  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains'
    );
  }
  return response;
}

export function middleware(request: NextRequest) {
  const host = request.headers.get('host');
  const url = request.nextUrl.clone();

  // Enforce athletecult.com or www.athletecult.com in production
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
    return addSecurityHeaders(NextResponse.redirect(url, 301));
  }

  return addSecurityHeaders(NextResponse.next());
}

export const config = {
  // Apply to all routes including API — excludes static assets
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
