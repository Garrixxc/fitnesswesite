#!/usr/bin/env bash
# ============================================================
# infra_inventory.sh — AthleteCult AWS Infra Inventory (READ-ONLY)
# ============================================================
# Lists: NAT Gateways, Elastic IPs, Load Balancers, RDS instances
# NO write operations. Safe to run any time.
# ============================================================

set -euo pipefail

REGION="us-west-2"

BOLD='\033[1m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
CYAN='\033[0;36m'
NC='\033[0m'

echo ""
echo -e "${BOLD}${CYAN}══════════════════════════════════════════════${NC}"
echo -e "${BOLD}${CYAN}   AthleteCult – AWS Infra Inventory           ${NC}"
echo -e "${BOLD}${CYAN}   Region: ${REGION}                            ${NC}"
echo -e "${BOLD}${CYAN}══════════════════════════════════════════════${NC}"
echo ""

# ── 1. NAT Gateways ──────────────────────────────────────────
echo -e "${BOLD}🌐 NAT Gateways${NC} ${YELLOW}(~\$32/month each if running)${NC}"
aws ec2 describe-nat-gateways \
  --region "$REGION" \
  --filter "Name=state,Values=available,pending,failed" \
  --query 'NatGateways[*].{ID:NatGatewayId, State:State, VPC:VpcId, Created:CreateTime}' \
  --output table 2>&1
echo ""

# ── 2. Elastic IPs ───────────────────────────────────────────
echo -e "${BOLD}📌 Elastic IPs${NC} ${YELLOW}(unassociated IPs cost \$0.005/hr = ~\$3.60/month)${NC}"
aws ec2 describe-addresses \
  --region "$REGION" \
  --query 'Addresses[*].{AllocationId:AllocationId, PublicIP:PublicIp, AssociatedWith:AssociationId, Domain:Domain}' \
  --output table 2>&1
echo -e "  ${RED}⚠  Elastic IPs with no AssociatedWith value are wasting money.${NC}"
echo ""

# ── 3. Load Balancers ────────────────────────────────────────
echo -e "${BOLD}⚖️  Application / Network Load Balancers${NC} ${YELLOW}(ALB ~\$16+/month, NLB ~\$16+/month)${NC}"
aws elbv2 describe-load-balancers \
  --region "$REGION" \
  --query 'LoadBalancers[*].{Name:LoadBalancerName, Type:Type, State:State.Code, DNS:DNSName}' \
  --output table 2>&1
echo ""

echo -e "${BOLD}⚖️  Classic Load Balancers${NC}"
aws elb describe-load-balancers \
  --region "$REGION" \
  --query 'LoadBalancerDescriptions[*].{Name:LoadBalancerName, DNS:DNSName, AZ:AvailabilityZones[0]}' \
  --output table 2>&1
echo ""

# ── 4. RDS Instances ─────────────────────────────────────────
echo -e "${BOLD}🗄️  RDS Instances${NC}"
aws rds describe-db-instances \
  --region "$REGION" \
  --query 'DBInstances[*].{
    ID:DBInstanceIdentifier,
    Class:DBInstanceClass,
    Engine:Engine,
    Status:DBInstanceStatus,
    MultiAZ:MultiAZ,
    Storage:AllocatedStorage
  }' \
  --output table 2>&1
echo ""

# ── 5. EC2 Instances ─────────────────────────────────────────
echo -e "${BOLD}💻 EC2 Instances${NC}"
aws ec2 describe-instances \
  --region "$REGION" \
  --filters "Name=instance-state-name,Values=running,stopped,stopping" \
  --query 'Reservations[*].Instances[*].{ID:InstanceId, Type:InstanceType, State:State.Name, Name:Tags[?Key==`Name`].Value|[0]}' \
  --output table 2>&1
echo ""

# ── 6. S3 Buckets ────────────────────────────────────────────
echo -e "${BOLD}🪣 S3 Buckets${NC}"
aws s3api list-buckets \
  --query 'Buckets[*].{Name:Name, Created:CreationDate}' \
  --output table 2>&1
echo ""

echo -e "${BOLD}${GREEN}✅ Inventory complete.${NC}"
echo ""
echo -e "${BOLD}${RED}🛑 TO STOP an RDS instance (do NOT auto-run — confirm first):${NC}"
echo -e "   ${CYAN}aws rds stop-db-instance --db-instance-identifier <ID> --region ${REGION}${NC}"
echo -e "   ${YELLOW}Impact: Stops billing for compute. Storage still billed. Auto-starts after 7 days.${NC}"
echo ""
echo -e "${BOLD}${RED}🛑 TO RELEASE an unassociated Elastic IP (do NOT auto-run — confirm first):${NC}"
echo -e "   ${CYAN}aws ec2 release-address --allocation-id <AllocationId> --region ${REGION}${NC}"
echo -e "   ${YELLOW}Impact: IP is released permanently. Cannot be recovered.${NC}"
echo ""
