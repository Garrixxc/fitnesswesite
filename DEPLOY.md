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

You'll get: `https://fitnesswesite.vercel.app`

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
- Add: `https://your-app.vercel.app/api/auth/callback/google`

**Razorpay Dashboard:**
- Add webhook: `https://your-app.vercel.app/api/razorpay/webhook`

---

## 🌐 Add Custom Domain Later

When you buy a domain:

1. Vercel Dashboard → Your Project → Settings → Domains
2. Add your domain (e.g., `runwithus.com`)
3. Update DNS records (Vercel shows exact steps)
4. Done! Free SSL included

---

## 💰 Cost

- **Vercel**: FREE forever (hobby tier)
- **Database**: ~$15/month (AWS RDS - already paying)
- **Domain**: ~$12/year (when you buy one)

---

## 🆘 Troubleshooting

### Build fails?
→ Check environment variables are all added

### Database error?
→ Verify `DATABASE_URL` is correct

### Auth not working?
→ Update Google OAuth redirect URLs

### Need help?
→ Check Vercel deployment logs

---

## 🎉 That's It!

Your site will be live at `https://your-app.vercel.app` in 5 minutes!

Every time you push to GitHub, Vercel auto-deploys. No manual work needed! 🚀
