-- CreateTable
CREATE TABLE "StrategicAnalysis" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "analysisVersion" INTEGER NOT NULL,
    "generatedByAI" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StrategicAnalysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SWOTAnalysis" (
    "id" UUID NOT NULL,
    "strategicAnalysisId" UUID NOT NULL,
    "strengths" TEXT[],
    "weaknesses" TEXT[],
    "opportunities" TEXT[],
    "threats" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SWOTAnalysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BusinessModelCanvas" (
    "id" UUID NOT NULL,
    "strategicAnalysisId" UUID NOT NULL,
    "keyPartners" TEXT[],
    "keyActivities" TEXT[],
    "keyResources" TEXT[],
    "valuePropositions" TEXT[],
    "customerRelationships" TEXT[],
    "channels" TEXT[],
    "customerSegments" TEXT[],
    "costStructure" TEXT[],
    "revenueStreams" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessModelCanvas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PortersFiveForces" (
    "id" UUID NOT NULL,
    "strategicAnalysisId" UUID NOT NULL,
    "competitiveRivalry" TEXT NOT NULL,
    "supplierPower" TEXT NOT NULL,
    "buyerPower" TEXT NOT NULL,
    "threatOfSubstitutes" TEXT NOT NULL,
    "threatOfNewEntrants" TEXT NOT NULL,
    "overallIndustryAttractiveness" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PortersFiveForces_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PESTELAnalysis" (
    "id" UUID NOT NULL,
    "strategicAnalysisId" UUID NOT NULL,
    "political" TEXT[],
    "economic" TEXT[],
    "social" TEXT[],
    "technological" TEXT[],
    "environmental" TEXT[],
    "legal" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PESTELAnalysis_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StrategicAnalysis_projectId_createdAt_idx" ON "StrategicAnalysis"("projectId", "createdAt");

-- CreateIndex
CREATE INDEX "StrategicAnalysis_projectId_analysisVersion_idx" ON "StrategicAnalysis"("projectId", "analysisVersion");

-- CreateIndex
CREATE UNIQUE INDEX "StrategicAnalysis_projectId_analysisVersion_key" ON "StrategicAnalysis"("projectId", "analysisVersion");

-- CreateIndex
CREATE UNIQUE INDEX "SWOTAnalysis_strategicAnalysisId_key" ON "SWOTAnalysis"("strategicAnalysisId");

-- CreateIndex
CREATE UNIQUE INDEX "BusinessModelCanvas_strategicAnalysisId_key" ON "BusinessModelCanvas"("strategicAnalysisId");

-- CreateIndex
CREATE UNIQUE INDEX "PortersFiveForces_strategicAnalysisId_key" ON "PortersFiveForces"("strategicAnalysisId");

-- CreateIndex
CREATE UNIQUE INDEX "PESTELAnalysis_strategicAnalysisId_key" ON "PESTELAnalysis"("strategicAnalysisId");

-- AddForeignKey
ALTER TABLE "StrategicAnalysis" ADD CONSTRAINT "StrategicAnalysis_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SWOTAnalysis" ADD CONSTRAINT "SWOTAnalysis_strategicAnalysisId_fkey" FOREIGN KEY ("strategicAnalysisId") REFERENCES "StrategicAnalysis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessModelCanvas" ADD CONSTRAINT "BusinessModelCanvas_strategicAnalysisId_fkey" FOREIGN KEY ("strategicAnalysisId") REFERENCES "StrategicAnalysis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortersFiveForces" ADD CONSTRAINT "PortersFiveForces_strategicAnalysisId_fkey" FOREIGN KEY ("strategicAnalysisId") REFERENCES "StrategicAnalysis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PESTELAnalysis" ADD CONSTRAINT "PESTELAnalysis_strategicAnalysisId_fkey" FOREIGN KEY ("strategicAnalysisId") REFERENCES "StrategicAnalysis"("id") ON DELETE CASCADE ON UPDATE CASCADE;
