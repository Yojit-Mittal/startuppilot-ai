CREATE TABLE "HealthSnapshot" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "projectId" UUID NOT NULL,
  "overallHealthScore" INTEGER NOT NULL,
  "validationScore" INTEGER NOT NULL,
  "marketScore" INTEGER NOT NULL,
  "competitionScore" INTEGER NOT NULL,
  "executionScore" INTEGER NOT NULL,
  "investorReadinessScore" INTEGER NOT NULL,
  "strategyScore" INTEGER NOT NULL,
  "lastCalculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "HealthSnapshot_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "HealthSnapshot"
ADD CONSTRAINT "HealthSnapshot_projectId_fkey"
FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX "HealthSnapshot_projectId_lastCalculatedAt_idx" ON "HealthSnapshot"("projectId", "lastCalculatedAt");
CREATE INDEX "HealthSnapshot_projectId_createdAt_idx" ON "HealthSnapshot"("projectId", "createdAt");
