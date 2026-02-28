# AWS Cost Guardrails — AthleteCult

> Last updated: 2026-02-28 | Account: `761018875037` | Primary region: `us-west-2`

---

## What Was Configured

### 1. Cost Budget — `AthleteCult-Monthly-10`

| Setting | Value |
|---|---|
| Type | Monthly Cost Budget |
| Limit | **$10.00 USD** |
| Scope | Whole account |
| Status | ✅ Active (healthy — $2.27 spent as of setup) |

**Alert thresholds** (all notify `gaurav.salvi411@gmail.com`):

| Alert | Type | Threshold |
|---|---|---|
| Early warning | Actual spend | 50% ($5.00) |
| High warning | Actual spend | 80% ($8.00) |
| Budget exceeded | Actual spend | 100% ($10.00) |
| Forecasted warning | Forecasted spend | 80% ($8.00) |

**CLI to verify:**
```bash
aws budgets describe-budget \
  --account-id 761018875037 \
  --budget-name "AthleteCult-Monthly-10"

aws budgets describe-notifications-for-budget \
  --account-id 761018875037 \
  --budget-name "AthleteCult-Monthly-10"
```

---

### 2. Cost Anomaly Detection

| Setting | Value |
|---|---|
| Monitor | `Default-Services-Monitor` (existing, whole account by service) |
| Monitor ARN | `arn:aws:ce::761018875037:anomalymonitor/8f8be04d-0ded-4a39-b4c0-c833b08c7797` |
| Subscription | `AthleteCult-Anomaly-Email` |
| Trigger | Anomaly impact ≥ **$5.00** |
| Frequency | Daily digest |
| Notify | `gaurav.salvi411@gmail.com` |

**CLI to verify:**
```bash
# View monitor
aws ce get-anomaly-monitors --region us-east-1

# View subscription
aws ce get-anomaly-subscriptions --region us-east-1

# View recent anomalies (last 30 days)
aws ce get-anomalies \
  --date-interval "StartDate=$(date -u -v-30d +%Y-%m-%d),EndDate=$(date -u -v+1d +%Y-%m-%d)" \
  --region us-east-1
```

---

### 3. Free Tier Alerts

AWS Free Tier usage alerts are managed in the Billing console. Your account had an existing 85% Free Tier alert. Keep this active.

**Verify / enable in Console:**
1. Go to [AWS Billing → Billing Preferences](https://us-east-1.console.aws.amazon.com/billing/home#/preferences)
2. Ensure **"Receive Free Tier usage alerts"** is checked ✅
3. Confirm email is `gaurav.salvi411@gmail.com`

---

## Weekly Cost Check Routine

Run these two scripts every week (or whenever you're curious):

```bash
# Cost breakdown — top services, RDS/VPC usage types, anomalies
./scripts/aws-cost/cost_report.sh

# Infra inventory — NAT gateways, EIPs, load balancers, RDS, EC2, S3
./scripts/aws-cost/infra_inventory.sh
```

### One-liner spot checks

```bash
# Current month spend by service (quick version)
aws ce get-cost-and-usage \
  --time-period "Start=$(date +%Y-%m-01),End=$(date -u -v+1d +%Y-%m-%d)" \
  --granularity MONTHLY \
  --metrics UnblendedCost \
  --group-by Type=DIMENSION,Key=SERVICE \
  --output table

# Budget health check
aws budgets describe-budget \
  --account-id 761018875037 \
  --budget-name "AthleteCult-Monthly-10" \
  --query 'Budget.CalculatedSpend'

# List RDS instances and their status
aws rds describe-db-instances \
  --region us-west-2 \
  --query 'DBInstances[*].{ID:DBInstanceIdentifier,Class:DBInstanceClass,Status:DBInstanceStatus}' \
  --output table

# List unassociated Elastic IPs (these are wasting money)
aws ec2 describe-addresses \
  --region us-west-2 \
  --query 'Addresses[?AssociationId==null].{AllocationId:AllocationId, IP:PublicIp}' \
  --output table

# List NAT Gateways
aws ec2 describe-nat-gateways \
  --region us-west-2 \
  --filter Name=state,Values=available \
  --query 'NatGateways[*].{ID:NatGatewayId,VPC:VpcId,Created:CreateTime}' \
  --output table
```

---

## What to Shut Down First if Costs Spike

Ordered by cost impact (highest first):

### 🔴 Priority 1 — NAT Gateway (~$32+/month)
NAT Gateways charge per hour **and** per GB of data. If you have one attached to a VPC with no real traffic, it's pure waste.

**Check:** `./scripts/aws-cost/infra_inventory.sh` → NAT Gateways section  
**Action (confirm before running):**
```bash
# ⚠️ DESTRUCTIVE — resources in that VPC will lose internet access
aws ec2 delete-nat-gateway --nat-gateway-id <nat-gateway-id> --region us-west-2
```

---

### 🔴 Priority 2 — Unassociated Elastic IPs (~$3.60/month each)
EIPs cost ~$0.005/hr when **not** attached to a running instance.

**Check:** `./scripts/aws-cost/infra_inventory.sh` → Elastic IPs section (null AssociationId)  
**Action (confirm before running):**
```bash
# ⚠️ PERMANENT — IP is released and cannot be recovered
aws ec2 release-address --allocation-id <allocation-id> --region us-west-2
```

---

### 🟡 Priority 3 — Idle RDS Instance
An idle `db.t3.micro` costs ~$13–25/month. Stopping it saves on compute (storage still billed, ~$0.10/GB/month).

> ⚠️ AWS auto-restarts stopped RDS instances after **7 days**. If you want it truly off, you need to re-stop it weekly or snapshot + delete.

**Check:** `./scripts/aws-cost/infra_inventory.sh` → RDS Instances section  
**Action (confirm before running):**
```bash
# ✅ Reversible — restarts cleanly; data preserved
aws rds stop-db-instance --db-instance-identifier <db-id> --region us-west-2
```

---

### 🟡 Priority 4 — Load Balancers (~$16+/month)
Each ALB/NLB has a minimum hourly charge even with no traffic.

**Check:** `./scripts/aws-cost/infra_inventory.sh` → Load Balancers section  
**Action (confirm before running):**
```bash
# ⚠️ Any services pointing at this LB will break
aws elbv2 delete-load-balancer --load-balancer-arn <arn> --region us-west-2
```

---

### 🟢 Priority 5 — S3 Storage
Typically cheap (<$0.023/GB/month). Monitor with:
```bash
aws s3 ls --recursive s3://<bucket-name> --human-readable --summarize
```

---

## How to Re-Create Everything (Repeatability)

If you ever need to recreate the budget from scratch:

```bash
# 1. Create the budget
aws budgets create-budget \
  --account-id 761018875037 \
  --budget '{
    "BudgetName": "AthleteCult-Monthly-10",
    "BudgetLimit": {"Amount": "10", "Unit": "USD"},
    "TimeUnit": "MONTHLY",
    "BudgetType": "COST",
    "CostTypes": {
      "IncludeTax": true, "IncludeSubscription": true,
      "UseBlended": false, "IncludeRefund": false,
      "IncludeCredit": false, "IncludeUpfront": true,
      "IncludeRecurring": true, "IncludeOtherSubscription": true,
      "IncludeSupport": true, "IncludeDiscount": true,
      "UseAmortized": false
    }
  }'

# 2. Add 50% actual alert
aws budgets create-notification \
  --account-id 761018875037 \
  --budget-name "AthleteCult-Monthly-10" \
  --notification '{"NotificationType":"ACTUAL","ComparisonOperator":"GREATER_THAN","Threshold":50,"ThresholdType":"PERCENTAGE","NotificationState":"ALARM"}' \
  --subscribers '[{"SubscriptionType":"EMAIL","Address":"gaurav.salvi411@gmail.com"}]'

# 3. Add 80% actual alert
aws budgets create-notification \
  --account-id 761018875037 \
  --budget-name "AthleteCult-Monthly-10" \
  --notification '{"NotificationType":"ACTUAL","ComparisonOperator":"GREATER_THAN","Threshold":80,"ThresholdType":"PERCENTAGE","NotificationState":"ALARM"}' \
  --subscribers '[{"SubscriptionType":"EMAIL","Address":"gaurav.salvi411@gmail.com"}]'

# 4. Add 100% actual alert
aws budgets create-notification \
  --account-id 761018875037 \
  --budget-name "AthleteCult-Monthly-10" \
  --notification '{"NotificationType":"ACTUAL","ComparisonOperator":"GREATER_THAN","Threshold":100,"ThresholdType":"PERCENTAGE","NotificationState":"ALARM"}' \
  --subscribers '[{"SubscriptionType":"EMAIL","Address":"gaurav.salvi411@gmail.com"}]'

# 5. Add 80% forecasted alert
aws budgets create-notification \
  --account-id 761018875037 \
  --budget-name "AthleteCult-Monthly-10" \
  --notification '{"NotificationType":"FORECASTED","ComparisonOperator":"GREATER_THAN","Threshold":80,"ThresholdType":"PERCENTAGE","NotificationState":"ALARM"}' \
  --subscribers '[{"SubscriptionType":"EMAIL","Address":"gaurav.salvi411@gmail.com"}]'

# 6. Create anomaly subscription (monitor already exists)
aws ce create-anomaly-subscription \
  --region us-east-1 \
  --anomaly-subscription '{
    "SubscriptionName": "AthleteCult-Anomaly-Email",
    "MonitorArnList": ["arn:aws:ce::761018875037:anomalymonitor/8f8be04d-0ded-4a39-b4c0-c833b08c7797"],
    "Subscribers": [{"Address": "gaurav.salvi411@gmail.com", "Type": "EMAIL"}],
    "Frequency": "DAILY",
    "ThresholdExpression": {
      "Dimensions": {
        "Key": "ANOMALY_TOTAL_IMPACT_ABSOLUTE",
        "MatchOptions": ["GREATER_THAN_OR_EQUAL"],
        "Values": ["5"]
      }
    }
  }'
```

---

## File Reference

| File | Purpose |
|---|---|
| `scripts/aws-cost/cost_report.sh` | Monthly cost breakdown by service + anomalies (read-only) |
| `scripts/aws-cost/infra_inventory.sh` | Lists all billable infra resources in us-west-2 (read-only) |
| `AWS_COST_GUARDRAILS.md` | This document |

---

> **Reminder:** You're currently spending ~$2.27/month. You're at ~23% of your $10 budget. ✅
