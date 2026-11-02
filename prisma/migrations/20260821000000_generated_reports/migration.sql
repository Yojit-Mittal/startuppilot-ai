CREATE TYPE "ReportType" AS ENUM ('ExecutiveSummary', 'StartupValidation', 'LeanCanvas', 'CustomerPersonas', 'CompetitorAnalysis', 'StrategicAnalysis', 'InvestorReadiness', 'GoToMarket', 'ExecutionRoadmap', 'CompleteStartup');
CREATE TYPE "ReportFileFormat" AS ENUM ('PDF', 'DOCX', 'HTML', 'Markdown', 'JSON', 'CSV');
CREATE TYPE "ReportStatus" AS ENUM ('Ready', 'Failed');

CREATE TABLE "GeneratedReport" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "projectId" UUID NOT NULL,
  "title" VARCHAR(200) NOT NULL,
  "reportType" "ReportType" NOT NULL,
  "description" TEXT NOT NULL,
  "fileFormat" "ReportFileFormat" NOT NULL,
  "status" "ReportStatus" NOT NULL DEFAULT 'Ready',
  "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "GeneratedReport_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "GeneratedReport_projectId_generatedAt_idx" ON "GeneratedReport"("projectId", "generatedAt");
CREATE INDEX "GeneratedReport_projectId_reportType_idx" ON "GeneratedReport"("projectId", "reportType");
ALTER TABLE "GeneratedReport" ADD CONSTRAINT "GeneratedReport_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
