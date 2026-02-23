h# 🚀 Quick Deploy to Vercel - 5 Minutes

## Step 1: Sign Up for Vercel (2 min)

1. Go to **[vercel.com/signup](https://vercel.com/signup)**
2. Click **"Continue with GitHub"**
3. Authorize Vercel

## Step 2: Import Your Project (1 min)

1. Click **"Add New Project"**
2. Find `Garrixxc/fitnesswesite`
3. Click **"Import"**

## Step 3: Add Environment Variables (2 min)

Click "Environment Variables" and add these:

### Required (Copy from your `.env.local`):

```
DATABASE_URL=postgresql://...your-aws-rds-url...
AUTH_SECRET=your-secret-here
AUTH_GOOGLE_ID=your-google-id
AUTH_GOOGLE_SECRET=your-google-secret
RAZORPAY_KEY_ID=rzp_test_SAdqBvmYckFujM
RAZORPAY_KEY_SECRET=2jQSbgbM85tZV0OoF7DWdXhM
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_SAdqBvmYckFujM
```

### Important:
- `NEXTAUTH_URL` will be auto-set by Vercel
- Add `RESEND_API_KEY` later when you have it

## Step 4: Deploy! (30 sec)

1. Click **"Deploy"**
2. Wait 2-3 minutes
3. Done! 🎉

## Your Live URL

You'll get: `https://athletecult.vercel.app`

(or similar - Vercel may add a random suffix if name is taken)

---

## ✅ After Deployment

### Test These:
- [ ] Homepage loads
- [ ] Events page works
- [ ] Sign in with Google
- [ ] Register for event
- [ ] Payment flow (TEST mode)
- [ ] Profile page

### Update OAuth Redirect URLs:

**Google Cloud Console:**
- Add: `https://athletecult.vercel.app/api/auth/callback/google`

**Razorpay Dashboard:**
- Add webhook: `https://athletecult.vercel.app/api/razorpay/webhook`

---

## 🌐 Add Custom Domain

Since you have `athletecult.com`:

1. Vercel Dashboard → Your Project → Settings → Domains
2. Add `athletecult.com` (if not already there)
3. For all other domains (like `fitnesswesite.vercel.app`):
   - Click "Edit" next to the domain
   - Set "Redirect to" → `athletecult.com`
   - Status Code → `308 Permanent Redirect`

This tells search engines and browsers that your site has moved permanently.

### 🛡️ Middleware Backup
I've also implemented a redirect in `src/middleware.ts` that will catch any requests hitting the old Vercel deployment URLs and send them to `https://athletecult.com`.

---

## 💰 Cost

- **Vercel**: FREE forever (hobby tier)
- **Database**: ~$15/month (AWS RDS)
- **Domain**: `athletecult.com` (already purchased)

---

## 🆘 Troubleshooting

### Build fails?
→ Check environment variables are all added.

### Database error?
→ Verify `DATABASE_URL` is correct.

### Auth not working?
→ Update Google OAuth redirect URLs.

### Need help?
→ Check Vercel deployment logs.

---

## 🎉 That's It!

Your site will be live at `https://athletecult.com`!

Every time you push to GitHub, Vercel auto-deploys. No manual work needed! 🚀

---

## 🔒 QA & Security

Run these locally before pushing to production:

```bash
# Unit tests (RBAC, validators, rate-limiter, S3 validation)
pnpm test

# TypeScript type check
pnpm typecheck

# ESLint (includes security rules)
pnpm lint

# E2E tests (requires: pnpm dev running in another terminal)
pnpm playwright install chromium  # first time only
pnpm e2e

# Dependency vulnerability audit
pnpm audit
```

See [SECURITY.md](./SECURITY.md) for the full security report, remaining risks, and improvement recommendations.
