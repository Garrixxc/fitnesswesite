# AthleteCult — Security & QA Report

*Generated: 2026-02-22 | Scope: Defensive hardening only*

---

## 1. What Was Implemented

### 1.1 Security Headers (Middleware)

**File:** [`src/middleware.ts`](file:///Users/gauravsalvi/Documents/fitnesswesite/src/middleware.ts)

All HTTP responses now include:

| Header | Value | Purpose |
|---|---|---|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'unsafe-inline' challenges.cloudflare.com va.vercel-scripts.com; ...` | Prevents XSS, data injection |
| `X-Frame-Options` | `SAMEORIGIN` | Prevents clickjacking |
| `X-Content-Type-Options` | `nosniff` | Prevents MIME sniffing attacks |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Controls referrer leakage |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` | Disables powerful APIs |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` (production only) | Enforces HTTPS |

> **Note:** CSP allows `'unsafe-inline'` for scripts to support Next.js hydration and Tailwind. For a stricter CSP, add nonces to inline scripts; this is a future improvement.

---

### 1.2 Admin Events POST — Zod Validation

**File:** [`src/app/api/admin/events/route.ts`](file:///Users/gauravsalvi/Documents/fitnesswesite/src/app/api/admin/events/route.ts)

**Before:** The POST body was plain-destructured with no schema (`const { title, sport, ... } = body`). Any field could be passed and potentially stored.

**After:** An `AdminCreateEventSchema` (extends `CreateEventSchema` with admin-only `featured` + `status` fields) is used. Unknown fields are stripped by Zod before the DB write. Returns a structured `VALIDATION_ERROR` on invalid input.

---

### 1.3 Upload Route — Folder Allowlist (Path Traversal Guard)

**File:** [`src/app/api/upload/route.ts`](file:///Users/gauravsalvi/Documents/fitnesswesite/src/app/api/upload/route.ts)

**Before:** The `folder` param from FormData was passed directly as the S3 key prefix. An attacker with session could set `folder=../../private` to inject arbitrary path segments.

**After:** Only `events`, `experts`, `clubs`, `profile`, `uploads` are accepted. Any other value returns `400`. The folder name is also sanitized to alphanumeric chars before the allowlist check.

---

### 1.4 ESLint Security Plugin

**File:** [`.eslintrc.json`](file:///Users/gauravsalvi/Documents/fitnesswesite/.eslintrc.json)

Added `eslint-plugin-security` with:
- `security/detect-eval-with-expression` → **error** (blocks `eval()`)
- `security/detect-non-literal-regexp` → **warn** (user-controlled regex can cause ReDoS)
- `security/detect-possible-timing-attacks` → **warn** (timing-attack-sensitive comparisons)
- `security/detect-non-literal-fs-filename` → **warn** (user-controlled file paths)

---

## 2. Automated Tests Added

### 2.1 Test Runner

**Vitest 4.x** is configured in [`vitest.config.ts`](file:///Users/gauravsalvi/Documents/fitnesswesite/vitest.config.ts) with TypeScript path alias support.

### 2.2 Unit Tests

| Test File | What It Tests |
|---|---|
| [`src/lib/__tests__/calories.test.ts`](file:///Users/gauravsalvi/Documents/fitnesswesite/src/lib/__tests__/calories.test.ts) | Calorie estimation formulas (pre-existing) |
| [`src/lib/__tests__/rbac.test.ts`](file:///Users/gauravsalvi/Documents/fitnesswesite/src/lib/__tests__/rbac.test.ts) | `requireAuth`, `requireAdmin`, `requirePhoneVerified`, `requireEventAccess`, `errorResponse` |
| [`src/lib/__tests__/rate-limit.test.ts`](file:///Users/gauravsalvi/Documents/fitnesswesite/src/lib/__tests__/rate-limit.test.ts) | Rate limiter counting, blocking, window reset, key isolation |
| [`src/lib/__tests__/validators.test.ts`](file:///Users/gauravsalvi/Documents/fitnesswesite/src/lib/__tests__/validators.test.ts) | `CreateEventSchema`: valid/invalid inputs, edge cases, date validation |
| [`src/lib/__tests__/s3-upload.test.ts`](file:///Users/gauravsalvi/Documents/fitnesswesite/src/lib/__tests__/s3-upload.test.ts) | `validateImage`: MIME allowlist, 2MB size limit, SVG/PDF rejection |

### 2.3 E2E Tests (Playwright)

**File:** [`tests/e2e/auth.spec.ts`](file:///Users/gauravsalvi/Documents/fitnesswesite/tests/e2e/auth.spec.ts)

Four test suites:
1. **Auth Flow** — landing loads, sign-in page visible, admin route protects unauthenticated users, events page is public
2. **Security Headers** — verifies CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy are actually sent
3. **API Security** — verifies `/api/events`, `/api/upload`, `/api/admin/events` all return 401 when unauthenticated

---

## 3. How to Run Tests

```bash
# Unit tests (fast, no network)
pnpm test

# Unit tests in watch mode
pnpm test:watch

# TypeScript type check
pnpm typecheck

# ESLint (now includes security rules)
pnpm lint

# E2E tests (requires dev server: pnpm dev)
pnpm e2e

# Dependency vulnerability audit
pnpm audit
```

---

## 4. Existing Security Strengths (No Changes Needed)

| Area | Implementation |
|---|---|
| **RBAC** | `requireAuth`, `requireAdmin`, `requirePhoneVerified`, `requireEventAccess` enforced across all mutation routes |
| **OTP Rate Limiting** | IP-based rate limit (5/hour) + Turnstile CAPTCHA on `/api/phone/send-otp` and `/api/phone/verify-otp` |
| **Events Rate Limiting** | 10 creates/minute per user on `/api/events` POST |
| **Prisma queries** | All DB queries use Prisma ORM with typed filters — no raw SQL injection risk |
| **Cookie Security** | NextAuth JWT uses HttpOnly, Secure, SameSite=Lax cookies (library-managed) |
| **Image Validation** | `validateImage()` in `s3-upload.ts` rejects files over 2MB and non-image MIMEs before S3 upload |
| **Slug Injection** | Slugs are generated server-side from sanitized title strings |

---

## 5. `NEXT_PUBLIC_*` Audit

The following environment variables are exposed to the browser:

| Variable | Safe? | Notes |
|---|---|---|
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | ✅ Yes | Public key by design; secret is server-only |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | ✅ Yes | Public Razorpay key by design |

No secrets found in `NEXT_PUBLIC_*` variables. ✅

---

## 6. Remaining Risks & Recommended Next Steps

| Risk | Severity | Recommendation |
|---|---|---|
| **In-memory rate limiter resets on restart** | Medium | Migrate to Redis/Upstash for persistent rate limiting in production at scale |
| **CSP `unsafe-inline` for scripts** | Medium | Add nonce-based CSP for Next.js inline scripts (requires custom `_document.tsx` setup) |
| **No CSRF token on form submissions** | Low | NextAuth JWT cookies use SameSite=Lax which mitigates most CSRF. Add explicit CSRF tokens for a higher security bar |
| **Admin events POST allows ORGANIZER** | Low–Medium | `requireAdmin` guards it; phone verification also required. Consider adding per-org audit logging |
| **pnpm audit moderate findings** | Varies | Run `pnpm audit` to see current state; address moderate+ findings |
| **No structured log redaction** | Low | Replace `console.error(e)` with a structured logger (e.g. Pino) that redacts PII fields |
| **E2E authenticated flows not tested** | Medium | Add Playwright tests for authenticated user flows (sign-in with credentials, create event, delete) using stored auth state |
| **Playwright browser not installed** | N/A | Run `pnpm playwright install chromium` before first E2E run |
