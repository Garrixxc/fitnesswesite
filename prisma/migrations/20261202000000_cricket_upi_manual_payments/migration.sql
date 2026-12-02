-- Additive only: cricket sport, manual UPI payments, player questionnaire.
ALTER TYPE "Sport" ADD VALUE IF NOT EXISTS 'CRICKET';
ALTER TYPE "PaymentStatus" ADD VALUE IF NOT EXISTS 'UNDER_REVIEW';

ALTER TABLE "Event" ADD COLUMN IF NOT EXISTS "upiId" TEXT;
ALTER TABLE "Event" ADD COLUMN IF NOT EXISTS "upiPayeeName" TEXT;

ALTER TABLE "Registration" ADD COLUMN IF NOT EXISTS "formAnswers" JSONB;
ALTER TABLE "Registration" ADD COLUMN IF NOT EXISTS "photoUrl" TEXT;
ALTER TABLE "Registration" ADD COLUMN IF NOT EXISTS "referenceCode" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "Registration_referenceCode_key" ON "Registration"("referenceCode");

ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "upiUtr" TEXT;
ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "proofUrl" TEXT;
ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "submittedAt" TIMESTAMP(3);
ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "verifiedAt" TIMESTAMP(3);
ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "verifiedById" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "Payment_upiUtr_key" ON "Payment"("upiUtr");
