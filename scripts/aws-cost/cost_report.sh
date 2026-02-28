#!/usr/bin/env bash
# ============================================================
# cost_report.sh — AthleteCult AWS Cost Report (READ-ONLY)
# ============================================================
# Usage: ./scripts/aws-cost/cost_report.sh
# No write operations. Safe to run any time.
# ============================================================

set -euo pipefail

ACCOUNT_ID="761018875037"
REGION="us-west-2"
# First day of current month
START_DATE=$(date -u +"%Y-%m-01")
# Tomorrow (end is exclusive in Cost Explorer)
END_DATE=$(date -u -v+1d +"%Y-%m-%d" 2>/dev/null || date -u -d "+1 day" +"%Y-%m-%d")
BUDGET_NAME="AthleteCult-Monthly-10"

BOLD='\033[1m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
CYAN='\033[0;36m'
NC='\033[0m'

echo ""
echo -e "${BOLD}${CYAN}══════════════════════════════════════════════${NC}"
echo -e "${BOLD}${CYAN}   AthleteCult – AWS Cost Report               ${NC}"
echo -e "${BOLD}${CYAN}   Account: ${ACCOUNT_ID}  | Region: ${REGION}  ${NC}"
echo -e "${BOLD}${CYAN}   Period:  ${START_DATE} → today               ${NC}"
echo -e "${BOLD}${CYAN}══════════════════════════════════════════════${NC}"
echo ""

# ── 1. Budget Status ─────────────────────────────────────────
echo -e "${BOLD}📊 Budget Status: ${BUDGET_NAME}${NC}"
BUDGET_JSON=$(aws budgets describe-budget \
  --account-id "$ACCOUNT_ID" \
  --budget-name "$BUDGET_NAME" \
  --output json 2>&1)

ACTUAL=$(echo "$BUDGET_JSON" | python3 -c "import json,sys; d=json.load(sys.stdin); print(d['Budget']['CalculatedSpend']['ActualSpend']['Amount'])" 2>/dev/null || echo "N/A")
LIMIT=$(echo "$BUDGET_JSON" | python3 -c "import json,sys; d=json.load(sys.stdin); print(d['Budget']['BudgetLimit']['Amount'])" 2>/dev/null || echo "10.0")
PCT=$(python3 -c "print(f'{float(\"$ACTUAL\")/float(\"$LIMIT\")*100:.1f}%')" 2>/dev/null || echo "N/A")

echo -e "  Spent this month : ${YELLOW}\$${ACTUAL}${NC} / \$${LIMIT}  (${PCT})"
echo ""

# ── 2. Top Services This Month ───────────────────────────────
echo -e "${BOLD}🔝 Top Services by Cost (This Month)${NC}"
aws ce get-cost-and-usage \
  --time-period "Start=${START_DATE},End=${END_DATE}" \
  --granularity MONTHLY \
  --metrics "UnblendedCost" \
  --group-by "Type=DIMENSION,Key=SERVICE" \
  --query 'ResultsByTime[0].Groups[?Metrics.UnblendedCost.Amount>`"0.001"`] | sort_by(@, &Metrics.UnblendedCost.Amount) | reverse(@).[{Service:Keys[0], Cost:Metrics.UnblendedCost.Amount, Unit:Metrics.UnblendedCost.Unit}]' \
  --output table 2>&1 | head -30
echo ""

# ── 3. Top Usage Types (RDS + VPC) ───────────────────────────
echo -e "${BOLD}🔍 Top Usage Types: RDS${NC}"
aws ce get-cost-and-usage \
  --time-period "Start=${START_DATE},End=${END_DATE}" \
  --granularity MONTHLY \
  --metrics "UnblendedCost" \
  --group-by "Type=DIMENSION,Key=USAGE_TYPE" \
  --filter '{"Dimensions":{"Key":"SERVICE","Values":["Amazon Relational Database Service"]}}' \
  --query 'ResultsByTime[0].Groups[?Metrics.UnblendedCost.Amount>`"0.0001"`].[{UsageType:Keys[0], Cost:Metrics.UnblendedCost.Amount}]' \
  --output table 2>&1 | head -20
echo ""

echo -e "${BOLD}🔍 Top Usage Types: VPC / Data Transfer${NC}"
aws ce get-cost-and-usage \
  --time-period "Start=${START_DATE},End=${END_DATE}" \
  --granularity MONTHLY \
  --metrics "UnblendedCost" \
  --group-by "Type=DIMENSION,Key=USAGE_TYPE" \
  --filter '{"Dimensions":{"Key":"SERVICE","Values":["Amazon Virtual Private Cloud"]}}' \
  --query 'ResultsByTime[0].Groups[?Metrics.UnblendedCost.Amount>`"0.0001"`].[{UsageType:Keys[0], Cost:Metrics.UnblendedCost.Amount}]' \
  --output table 2>&1 | head -20
echo ""

# ── 4. Recent Anomalies ───────────────────────────────────────
echo -e "${BOLD}🚨 Recent Cost Anomalies (last 30 days)${NC}"
ANOM_START=$(date -u -v-30d +"%Y-%m-%d" 2>/dev/null || date -u -d "-30 days" +"%Y-%m-%d")
aws ce get-anomalies \
  --date-interval "StartDate=${ANOM_START},EndDate=${END_DATE}" \
  --region us-east-1 \
  --query 'Anomalies[*].{Service:AnomalyDetails.ServiceName, Impact:Impact.TotalImpact, Start:AnomalyStartDate, Status:AnomalyEndDate}' \
  --output table 2>&1 | head -20 || echo "  No anomalies found or none detected yet."
echo ""

echo -e "${BOLD}${GREEN}✅ Cost report complete.${NC}"
echo -e "   Run ${CYAN}./scripts/aws-cost/infra_inventory.sh${NC} for resource inventory."
echo ""
