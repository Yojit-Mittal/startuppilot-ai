CREATE TABLE "AnalyticsSnapshot" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "projectId" UUID NOT NULL,
  "snapshotDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "overallHealthScore" INTEGER NOT NULL,
  "validationScore" INTEGER NOT NULL,
  "marketScore" INTEGER NOT NULL,
  "competitionScore" INTEGER NOT NULL,
  "executionScore" INTEGER NOT NULL,
  "investorReadinessScore" INTEGER NOT NULL,
  "projectCompleteness" INTEGER NOT NULL,
  "reportCount" INTEGER NOT NULL,
  "analysisCount" INTEGER NOT NULL,
  "roadmapCompletion" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "AnalyticsSnapshot_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AnalyticsEvent" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "projectId" UUID NOT NULL,
  "eventType" VARCHAR(80) NOT NULL,
  "eventName" VARCHAR(160) NOT NULL,
  "metadata" JSONB NOT NULL DEFAULT '{}',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "AnalyticsEvent_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "AnalyticsSnapshot"
ADD CONSTRAINT "AnalyticsSnapshot_projectId_fkey"
FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AnalyticsEvent"
ADD CONSTRAINT "AnalyticsEvent_projectId_fkey"
FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX "AnalyticsSnapshot_projectId_snapshotDate_idx" ON "AnalyticsSnapshot"("projectId", "snapshotDate");
CREATE INDEX "AnalyticsSnapshot_projectId_createdAt_idx" ON "AnalyticsSnapshot"("projectId", "createdAt");
CREATE INDEX "AnalyticsEvent_projectId_createdAt_idx" ON "AnalyticsEvent"("projectId", "createdAt");
CREATE INDEX "AnalyticsEvent_projectId_eventType_idx" ON "AnalyticsEvent"("projectId", "eventType");
