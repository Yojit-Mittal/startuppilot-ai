CREATE TABLE "StartupAnalysis" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "projectId" UUID NOT NULL,
  "analysisVersion" INTEGER NOT NULL,
  "executiveSummary" TEXT NOT NULL,
  "problemStatement" TEXT NOT NULL,
  "solutionOverview" TEXT NOT NULL,
  "targetAudience" TEXT NOT NULL,
  "valueProposition" TEXT NOT NULL,
  "competitiveAdvantage" TEXT NOT NULL,
  "marketOpportunity" TEXT NOT NULL,
  "risks" TEXT[] NOT NULL,
  "recommendations" TEXT[] NOT NULL,
  "overallScore" INTEGER NOT NULL,
  "confidenceScore" INTEGER NOT NULL,
  "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StartupAnalysis_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "StartupAnalysis_projectId_analysisVersion_key" ON "StartupAnalysis"("projectId", "analysisVersion");
CREATE INDEX "StartupAnalysis_projectId_generatedAt_idx" ON "StartupAnalysis"("projectId", "generatedAt");
CREATE INDEX "StartupAnalysis_projectId_analysisVersion_idx" ON "StartupAnalysis"("projectId", "analysisVersion");

ALTER TABLE "StartupAnalysis"
  ADD CONSTRAINT "StartupAnalysis_projectId_fkey"
  FOREIGN KEY ("projectId")
  REFERENCES "Project"("id")
  ON DELETE CASCADE
  ON UPDATE CASCADE;
