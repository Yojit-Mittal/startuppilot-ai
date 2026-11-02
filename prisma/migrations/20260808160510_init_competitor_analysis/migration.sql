-- CreateEnum
CREATE TYPE "CompetitorType" AS ENUM ('Direct', 'Indirect', 'Replacement');

-- CreateEnum
CREATE TYPE "ThreatLevel" AS ENUM ('Low', 'Medium', 'High', 'Critical');

-- AlterTable
ALTER TABLE "CustomerPersona" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "LeanCanvas" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Project" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "StartupAnalysis" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- CreateTable
CREATE TABLE "CompetitorAnalysis" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "analysisVersion" INTEGER NOT NULL,
    "marketOverview" TEXT NOT NULL,
    "marketSize" VARCHAR(120) NOT NULL,
    "growthRate" VARCHAR(80) NOT NULL,
    "keyTrends" TEXT[],
    "barriersToEntry" TEXT[],
    "risks" TEXT[],
    "recommendations" TEXT[],
    "generatedByAI" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CompetitorAnalysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Competitor" (
    "id" UUID NOT NULL,
    "analysisId" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "description" TEXT NOT NULL,
    "website" VARCHAR(500),
    "logoUrl" VARCHAR(500),
    "competitorType" "CompetitorType" NOT NULL,
    "threatLevel" "ThreatLevel" NOT NULL,
    "targetAudience" TEXT NOT NULL,
    "valueProposition" TEXT NOT NULL,
    "pricingStrategy" TEXT NOT NULL,
    "marketingStrategy" TEXT NOT NULL,
    "strengths" TEXT[],
    "weaknesses" TEXT[],
    "keyFeatures" TEXT[],
    "differentiation" TEXT NOT NULL,
    "marketShare" VARCHAR(80) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Competitor_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CompetitorAnalysis_projectId_createdAt_idx" ON "CompetitorAnalysis"("projectId", "createdAt");

-- CreateIndex
CREATE INDEX "CompetitorAnalysis_projectId_analysisVersion_idx" ON "CompetitorAnalysis"("projectId", "analysisVersion");

-- CreateIndex
CREATE UNIQUE INDEX "CompetitorAnalysis_projectId_analysisVersion_key" ON "CompetitorAnalysis"("projectId", "analysisVersion");

-- CreateIndex
CREATE INDEX "Competitor_analysisId_idx" ON "Competitor"("analysisId");

-- CreateIndex
CREATE INDEX "Competitor_analysisId_competitorType_idx" ON "Competitor"("analysisId", "competitorType");

-- CreateIndex
CREATE INDEX "Competitor_analysisId_threatLevel_idx" ON "Competitor"("analysisId", "threatLevel");

-- AddForeignKey
ALTER TABLE "CompetitorAnalysis" ADD CONSTRAINT "CompetitorAnalysis_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Competitor" ADD CONSTRAINT "Competitor_analysisId_fkey" FOREIGN KEY ("analysisId") REFERENCES "CompetitorAnalysis"("id") ON DELETE CASCADE ON UPDATE CASCADE;
