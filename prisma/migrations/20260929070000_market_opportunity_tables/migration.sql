CREATE TABLE "MarketOpportunityAnalysis" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "projectId" UUID NOT NULL,
  "analysisVersion" INTEGER NOT NULL,
  "generatedByAI" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MarketOpportunityAnalysis_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MarketOpportunity" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "analysisId" UUID NOT NULL,
  "tam" TEXT NOT NULL,
  "sam" TEXT NOT NULL,
  "som" TEXT NOT NULL,
  "marketGrowthRate" VARCHAR(80) NOT NULL,
  "marketSummary" TEXT NOT NULL,
  "marketAssumptions" TEXT[] NOT NULL,
  "expansionOpportunities" TEXT[] NOT NULL,
  "marketRisks" TEXT[] NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MarketOpportunity_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "GoToMarketStrategy" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "analysisId" UUID NOT NULL,
  "positioning" TEXT NOT NULL,
  "pricingStrategy" TEXT NOT NULL,
  "launchPlan" TEXT NOT NULL,
  "customerAcquisition" TEXT NOT NULL,
  "salesStrategy" TEXT NOT NULL,
  "growthStrategy" TEXT NOT NULL,
  "marketingChannels" TEXT[] NOT NULL,
  "earlyAdopters" TEXT[] NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "GoToMarketStrategy_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "InvestorReadiness" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "analysisId" UUID NOT NULL,
  "overallScore" INTEGER NOT NULL,
  "investmentScore" INTEGER NOT NULL,
  "technologyScore" INTEGER NOT NULL,
  "scalabilityScore" INTEGER NOT NULL,
  "marketScore" INTEGER NOT NULL,
  "teamScore" INTEGER NOT NULL,
  "executionScore" INTEGER NOT NULL,
  "fundingStageRecommendation" VARCHAR(120) NOT NULL,
  "keyStrengths" TEXT[] NOT NULL,
  "majorRisks" TEXT[] NOT NULL,
  "recommendations" TEXT[] NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "InvestorReadiness_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MarketOpportunityAnalysis_projectId_analysisVersion_key" ON "MarketOpportunityAnalysis"("projectId", "analysisVersion");
CREATE INDEX "MarketOpportunityAnalysis_projectId_createdAt_idx" ON "MarketOpportunityAnalysis"("projectId", "createdAt");
CREATE INDEX "MarketOpportunityAnalysis_projectId_analysisVersion_idx" ON "MarketOpportunityAnalysis"("projectId", "analysisVersion");

CREATE UNIQUE INDEX "MarketOpportunity_analysisId_key" ON "MarketOpportunity"("analysisId");
CREATE UNIQUE INDEX "GoToMarketStrategy_analysisId_key" ON "GoToMarketStrategy"("analysisId");
CREATE UNIQUE INDEX "InvestorReadiness_analysisId_key" ON "InvestorReadiness"("analysisId");

ALTER TABLE "MarketOpportunityAnalysis" ADD CONSTRAINT "MarketOpportunityAnalysis_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MarketOpportunity" ADD CONSTRAINT "MarketOpportunity_analysisId_fkey" FOREIGN KEY ("analysisId") REFERENCES "MarketOpportunityAnalysis"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GoToMarketStrategy" ADD CONSTRAINT "GoToMarketStrategy_analysisId_fkey" FOREIGN KEY ("analysisId") REFERENCES "MarketOpportunityAnalysis"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "InvestorReadiness" ADD CONSTRAINT "InvestorReadiness_analysisId_fkey" FOREIGN KEY ("analysisId") REFERENCES "MarketOpportunityAnalysis"("id") ON DELETE CASCADE ON UPDATE CASCADE;
