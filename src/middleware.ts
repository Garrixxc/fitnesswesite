import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// ── Security Headers ────────────────────────────────────────────────────────
// Content-Security-Policy: allow self, Google OAuth, Pexels videos/images,
// Vercel analytics, and the Cloudflare Turnstile widget.
// TODO(CSP-NONCE): Path to remove 'unsafe-inline' from script-src:
//   1. Generate a cryptographic nonce per request in this middleware.
//   2. Expose it via a response header (e.g. X-Nonce) for layout.tsx to read.
//   3. Apply nonce to all <Script> / inline <script> tags in layout.tsx.
//   4. Replace "'unsafe-inline'" with "'nonce-{nonce}'" below.
//   5. Verify Cloudflare Turnstile and Vercel Analytics scripts still load.
//   Tailwind (CSS) does NOT require 'unsafe-inline' for styles post-purge.
const CSP = [
  "default-src 'self'",
  // Scripts: self + Next.js inline chunks + Turnstile + Vercel analytics + WASM
  // 'unsafe-inline' and 'unsafe-eval' are often required for Lottie engines and Next.js hydration.
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: https://challenges.cloudflare.com https://va.vercel-scripts.com",
  // Styles: self + inline (Tailwind purge keeps this safe; no external stylesheets)
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  // Images: self + S3 + Google avatars + Unsplash + Pexels images + data URIs
  "img-src 'self' data: blob: https://fitnesshub-uploads.s3.us-west-2.amazonaws.com https://lh3.googleusercontent.com https://images.unsplash.com https://images.pexels.com https://i.ytimg.com",
  // Media: Pexels video CDN
  "media-src 'self' https://videos.pexels.com",
  // Frames: Cloudflare Turnstile + YouTube embeds (league interviews / live matches)
  "frame-src https://challenges.cloudflare.com https://www.youtube-nocookie.com https://www.youtube.com",
  // Clickjacking protection via CSP (frame-ancestors supersedes X-Frame-Options
  // in modern browsers; keep X-Frame-Options for legacy compat).
  "frame-ancestors 'self'",
  // Connect: self + Vercel analytics endpoint + data:
  "connect-src 'self' data: https://va.vercel-scripts.com https://vitals.vercel-insights.com",
  // Fonts: self + Google fonts
  "font-src 'self' https://fonts.gstatic.com",
  // Workers: self + blob (needed for some Lottie/canvas players)
  "worker-src 'self' blob:",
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
  // HSTS — production only; 1-year max-age.
  // NOTE: 'includeSubDomains' is intentionally omitted. Only add it when you
  // can guarantee every subdomain (including dev/staging/preview) is HTTPS.
  // Premature inclusion will break HTTP-only subdomains for an entire year
  // with no easy rollback (HSTS is enforced by the browser, not the server).
  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000'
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
