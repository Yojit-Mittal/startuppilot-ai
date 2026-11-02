CREATE TABLE "LeanCanvas" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "projectId" UUID NOT NULL,
  "analysisVersion" INTEGER NOT NULL,
  "problem" TEXT NOT NULL,
  "customerSegments" TEXT NOT NULL,
  "uniqueValueProposition" TEXT NOT NULL,
  "solution" TEXT NOT NULL,
  "channels" TEXT NOT NULL,
  "revenueStreams" TEXT NOT NULL,
  "costStructure" TEXT NOT NULL,
  "keyMetrics" TEXT NOT NULL,
  "unfairAdvantage" TEXT NOT NULL,
  "generatedByAI" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "LeanCanvas_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LeanCanvas_projectId_analysisVersion_key" ON "LeanCanvas"("projectId", "analysisVersion");
CREATE INDEX "LeanCanvas_projectId_createdAt_idx" ON "LeanCanvas"("projectId", "createdAt");
CREATE INDEX "LeanCanvas_projectId_analysisVersion_idx" ON "LeanCanvas"("projectId", "analysisVersion");

ALTER TABLE "LeanCanvas"
  ADD CONSTRAINT "LeanCanvas_projectId_fkey"
  FOREIGN KEY ("projectId")
  REFERENCES "Project"("id")
  ON DELETE CASCADE
  ON UPDATE CASCADE;
