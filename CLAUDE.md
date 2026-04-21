# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**AthleteCult** — an Indian fitness event discovery and registration platform built with Next.js 14 App Router. Users can discover events (marathons, triathlons, cycling races), register with payment, follow training plans, and join clubs. Admins manage events, clubs, experts, and discount codes.

## Commands

```bash
npm run dev           # Start dev server
npm run build         # Production build
npm run typecheck     # TypeScript type check
npm run lint          # ESLint
npm run test          # Vitest unit tests
npm run test:watch    # Vitest watch mode
npm run e2e           # Playwright E2E tests
npm run e2e:ui        # Playwright with UI

# Database
npm run prisma:migrate   # Run migrations
npm run prisma:push      # Push schema (dev)
npm run prisma:studio    # Open Prisma Studio
npm run seed             # Seed database (tsx prisma/seed.ts)
```

## Architecture

### Stack
- **Framework**: Next.js 14.2 App Router (TypeScript)
- **Database**: PostgreSQL on AWS RDS via Prisma v6 (`/src/generated/client`)
- **Auth**: NextAuth.js v5 (beta) — Google/GitHub OAuth, JWT sessions
- **UI**: Shadcn/ui + Radix UI + Tailwind CSS
- **Payments**: Razorpay (test mode)
- **Storage**: AWS S3 (`fitnesshub-uploads`, us-west-2)
- **Email**: Resend (currently in simulation/console-log mode)
- **OTP**: MSG91 or Textlocal (configurable via `OTP_PROVIDER` env var)

### Key Directories
- `src/app/api/` — All REST API routes, organized by feature
- `src/app/admin/` — Admin dashboard pages
- `src/lib/scrapers/` — 6 event scrapers (IndiaRunning, Procam, Runizen, BookMyMarathon, BSFIndia, TriathlonBharath)
- `src/lib/validators/` — Zod schemas for all inputs
- `src/lib/security/` — Rate limiting (DB-backed with in-memory fallback), Turnstile CAPTCHA
- `src/lib/otp/` — Phone OTP service
- `src/components/ui/` — Shadcn component library
- `prisma/schema.prisma` — Source of truth for all data models

### Auth Pattern
Every protected API route uses these helpers from `src/lib/auth/`:
```ts
const user = await requireAuth()        // throws 401 if unauthenticated
requireAdmin(user)                      // throws 403 if not ADMIN role
requirePhoneVerified(user)              // throws 403 if phone unverified
```
JWT tokens carry `user.id`, `user.role`, and phone verification status. Admin detection is email-based (`ADMIN_EMAIL` env var) plus DB role field.

### API Response Convention
All API routes return JSON. Errors use `errorResponse(status, code, message)`. Validation is done with Zod schemas before any DB access.

### Event Lifecycle
Events have a `source` field (`manual` | `scraped`) and `status` (`DRAFT` | `PUBLISHED` | `ARCHIVED`). Scraped events land as `DRAFT` — admins review and publish. `registrationMode` is `INTERNAL` (Razorpay) or `EXTERNAL` (redirect to source URL).

### Scraper Flow
Cron hits `/api/cron/scrape-events` (weekly, Sunday) → each scraper fetches HTML with Cheerio → events deduped by date+title → inserted as `DRAFT`. Cron routes are protected by `Authorization: Bearer CRON_SECRET`. Supports `?dryRun=true`.

### Payment Flow
1. `POST /api/razorpay/create-order` — creates Razorpay order, stores pending Registration
2. Client renders Razorpay checkout
3. `POST /api/razorpay/verify-payment` — verifies HMAC signature, updates Registration status
4. `POST /api/razorpay/webhook` — fallback for async confirmation

### Routing Notes
- `/training` permanently redirects to `/train?tab=plans`
- `/workouts` permanently redirects to `/train?tab=workouts`
- These redirects are in `next.config.js`

### E2E Test Mode
Set `NEXT_PUBLIC_E2E_TEST_MODE=true` to enable Playwright test user injection via cookie (bypasses OAuth).

## Key Environment Variables

```
DATABASE_URL, DIRECT_URL          # Prisma (pooled + direct for migrations)
NEXTAUTH_SECRET, NEXTAUTH_URL
AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET
RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, NEXT_PUBLIC_RAZORPAY_KEY_ID
RESEND_API_KEY, FROM_EMAIL
ADMIN_EMAIL
AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, AWS_S3_BUCKET_NAME
CRON_SECRET
OTP_PROVIDER                       # "msg91" or "textlocal"
```

## Image Upload Constraints
- Max 2MB, formats: JPG/PNG/WEBP only
- Allowed S3 folders: `events`, `experts`, `clubs`, `profile`, `uploads`
- Sharp is used for metadata extraction/optimization
