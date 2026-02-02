# AWS Billing Alerts & Budget Setup

## 🚨 Important: Set This Up BEFORE Using AWS Services

This guide will help you set up billing alerts to avoid unexpected AWS charges during development.

---

## Step 1: Enable Billing Alerts

### 1.1 Access Billing Preferences

1. Sign in to AWS Console: https://console.aws.amazon.com/
2. Click your account name (top right) → **Billing and Cost Management**
3. In the left sidebar, click **Billing Preferences**

### 1.2 Enable Alerts

Check these boxes:
- ✅ **Receive PDF Invoice By Email**
- ✅ **Receive Free Tier Usage Alerts**
- ✅ **Receive Billing Alerts**

Click **Save preferences**

---

## Step 2: Create CloudWatch Billing Alarm

### 2.1 Switch to US East (N. Virginia) Region

**IMPORTANT**: Billing metrics are only available in `us-east-1`

1. In the top-right corner, click the region dropdown
2. Select **US East (N. Virginia)** `us-east-1`

### 2.2 Open CloudWatch

1. Search for "CloudWatch" in the AWS search bar
2. Click **CloudWatch** to open the service

### 2.3 Create Alarm

1. In the left sidebar, click **Alarms** → **All alarms**
2. Click **Create alarm** button
3. Click **Select metric**

### 2.4 Select Billing Metric

1. Click **Billing** → **Total Estimated Charge**
2. Check the box next to **EstimatedCharges** (USD)
3. Click **Select metric**

### 2.5 Configure Alarm

**Metric Configuration:**
- Statistic: `Maximum`
- Period: `6 hours`

**Conditions:**
- Threshold type: `Static`
- Whenever EstimatedCharges is: `Greater`
- than: `10` (or your desired amount in USD)

Click **Next**

### 2.6 Configure Notifications

**SNS Topic:**
- Select: `Create new topic`
- Topic name: `billing-alerts`
- Email endpoint: `gaurav.salvi411@gmail.com` (your email)

Click **Create topic**

⚠️ **Important**: Check your email and **confirm the SNS subscription**!

Click **Next**

### 2.7 Name the Alarm

- Alarm name: `Billing-Alert-$10`
- Alarm description: `Alert when AWS charges exceed $10`

Click **Next** → **Create alarm**

---

## Step 3: Create AWS Budget (Recommended)

Budgets provide more detailed tracking and multiple alert thresholds.

### 3.1 Access AWS Budgets

1. Go to **Billing and Cost Management**
2. Click **Budgets** in the left sidebar
3. Click **Create budget**

### 3.2 Choose Budget Type

- Select **Cost budget - Recommended**
- Click **Next**

### 3.3 Set Budget Details

**Budget Setup:**
- Budget name: `Development-Monthly-Budget`
- Period: `Monthly`
- Budget renewal type: `Recurring budget`
- Start month: (Current month)
- Budgeting method: `Fixed`
- Enter budgeted amount: `$10.00`

Click **Next**

### 3.4 Configure Alerts

**Alert #1 - 50% Threshold:**
- Threshold: `50%` of budgeted amount
- Email recipients: `gaurav.salvi411@gmail.com`

Click **Add an alert threshold**

**Alert #2 - 80% Threshold:**
- Threshold: `80%` of budgeted amount
- Email recipients: `gaurav.salvi411@gmail.com`

Click **Add an alert threshold**

**Alert #3 - 100% Threshold:**
- Threshold: `100%` of budgeted amount
- Email recipients: `gaurav.salvi411@gmail.com`

Click **Next** → **Create budget**

---

## Step 4: Set Up Service-Specific Limits

### 4.1 RDS (Database) Protection

Your RDS instance is already running. To prevent unexpected charges:

**Option A: Stop RDS when not testing**
```bash
# Stop RDS instance (it will auto-start after 7 days)
aws rds stop-db-instance --db-instance-identifier fitness-website-db
```

**Option B: Set up automated stop/start**
- Use AWS Lambda + EventBridge to stop RDS at night
- Start it only when needed

### 4.2 Monitor Free Tier Usage

AWS Free Tier includes:
- **RDS**: 750 hours/month of db.t3.micro (you're using this)
- **S3**: 5GB storage, 20,000 GET requests, 2,000 PUT requests
- **CloudFront**: 50GB data transfer out
- **Lambda**: 1M requests/month

**Check Free Tier Usage:**
1. Go to **Billing and Cost Management**
2. Click **Free Tier** in the left sidebar
3. Monitor your usage regularly

---

## Step 5: Cost Optimization Tips

### 5.1 Current Setup (Estimated Costs)

Based on your current setup:

| Service | Configuration | Estimated Cost |
|---------|--------------|----------------|
| **RDS PostgreSQL** | db.t3.micro (Free Tier) | **$0** (first 750 hrs/month) |
| **S3** | Minimal usage | **~$0.50/month** |
| **CloudFront** | Minimal traffic | **~$1-2/month** |
| **Data Transfer** | Minimal | **~$0.50/month** |
| **Total** | | **~$2-3/month** |

✅ You should stay well under $10/month during development!

### 5.2 Ways to Reduce Costs

1. **Stop RDS when not using**
   ```bash
   # Stop database
   aws rds stop-db-instance --db-instance-identifier fitness-website-db
   
   # Start when needed
   aws rds start-db-instance --db-instance-identifier fitness-website-db
   ```

2. **Use Vercel's database instead** (Free tier)
   - Vercel Postgres: 256MB free
   - Good for development/testing

3. **Delay CloudFront setup**
   - Use direct S3 URLs during development
   - Add CloudFront only before launch

4. **Use Upstash Redis** (Free tier)
   - 10,000 commands/day free
   - No AWS ElastiCache needed

---

## Step 6: Monitor Your Costs

### 6.1 Daily Cost Monitoring

1. Go to **Billing and Cost Management**
2. Click **Cost Explorer**
3. View daily costs and trends

### 6.2 Set Up Cost Anomaly Detection

1. Go to **Billing and Cost Management**
2. Click **Cost Anomaly Detection**
3. Click **Create monitor**
4. Select **All AWS services**
5. Add your email for alerts

---

## Emergency: If You Exceed Budget

### Immediate Actions:

1. **Stop RDS Instance**
   ```bash
   aws rds stop-db-instance --db-instance-identifier fitness-website-db
   ```

2. **Delete S3 Objects** (if many uploaded)
   - Go to S3 console
   - Empty the bucket

3. **Disable CloudFront Distribution**
   - Go to CloudFront console
   - Disable the distribution

4. **Check for Running EC2 Instances**
   - Go to EC2 console
   - Terminate any running instances

5. **Review Cost Explorer**
   - Identify which service is causing charges
   - Take appropriate action

---

## Quick Setup Checklist

- [ ] Enable billing alerts in Billing Preferences
- [ ] Create CloudWatch billing alarm ($10 threshold)
- [ ] Create AWS Budget with 50%, 80%, 100% alerts
- [ ] Confirm SNS email subscription
- [ ] Set up cost anomaly detection
- [ ] Bookmark AWS Cost Explorer
- [ ] Save this document for reference

---

## Support & Resources

- **AWS Free Tier**: https://aws.amazon.com/free/
- **AWS Pricing Calculator**: https://calculator.aws/
- **AWS Cost Management**: https://console.aws.amazon.com/cost-management/

---

## Alternative: Use Free Tier Services Only

If you want to avoid AWS costs entirely during development:

1. **Database**: Use Vercel Postgres (256MB free) or Supabase (500MB free)
2. **Storage**: Use Vercel Blob Storage (free tier) or Supabase Storage
3. **Caching**: Use Upstash Redis (10K commands/day free)
4. **CDN**: Use Vercel's built-in CDN (included)

This way, you can develop completely free and migrate to AWS only when launching!

---

**Next Steps:**
1. Follow Steps 1-3 above to set up billing alerts
2. Confirm your email subscription
3. Monitor your costs weekly
4. Let me know once alerts are set up, and I'll continue with the implementation!
