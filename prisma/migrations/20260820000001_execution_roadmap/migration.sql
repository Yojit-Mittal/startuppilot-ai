CREATE TYPE "TaskPriority" AS ENUM ('High', 'Medium', 'Low');
CREATE TYPE "TaskStatus" AS ENUM ('Todo', 'InProgress', 'Done');
CREATE TYPE "RiskLevel" AS ENUM ('High', 'Medium', 'Low');

CREATE TABLE "ExecutionRoadmap" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "projectId" UUID NOT NULL,
  "analysisVersion" INTEGER NOT NULL,
  "title" VARCHAR(200) NOT NULL,
  "overview" TEXT NOT NULL,
  "estimatedDuration" VARCHAR(80) NOT NULL,
  "successProbability" VARCHAR(80) NOT NULL,
  "generatedByAI" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ExecutionRoadmap_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RoadmapPhase" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "roadmapId" UUID NOT NULL,
  "title" VARCHAR(120) NOT NULL,
  "description" TEXT NOT NULL,
  "order" INTEGER NOT NULL,
  "estimatedDuration" VARCHAR(80) NOT NULL,
  "objectives" TEXT[] NOT NULL,
  "successCriteria" TEXT[] NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "RoadmapPhase_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RoadmapTask" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "phaseId" UUID NOT NULL,
  "title" VARCHAR(200) NOT NULL,
  "description" TEXT NOT NULL,
  "priority" "TaskPriority" NOT NULL DEFAULT 'Medium',
  "status" "TaskStatus" NOT NULL DEFAULT 'Todo',
  "estimatedHours" INTEGER NOT NULL DEFAULT 0,
  "owner" VARCHAR(80) NOT NULL,
  "dependencies" TEXT[] NOT NULL,
  "deliverables" TEXT[] NOT NULL,
  "successCriteria" TEXT NOT NULL,
  "riskLevel" "RiskLevel" NOT NULL DEFAULT 'Medium',
  "kpi" TEXT NOT NULL,
  "dueDate" VARCHAR(40),
  "order" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "RoadmapTask_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ExecutionRoadmap_projectId_analysisVersion_key" ON "ExecutionRoadmap"("projectId", "analysisVersion");
CREATE INDEX "ExecutionRoadmap_projectId_createdAt_idx" ON "ExecutionRoadmap"("projectId", "createdAt");
CREATE INDEX "ExecutionRoadmap_projectId_analysisVersion_idx" ON "ExecutionRoadmap"("projectId", "analysisVersion");
CREATE INDEX "RoadmapPhase_roadmapId_order_idx" ON "RoadmapPhase"("roadmapId", "order");
CREATE INDEX "RoadmapTask_phaseId_order_idx" ON "RoadmapTask"("phaseId", "order");
CREATE INDEX "RoadmapTask_phaseId_priority_idx" ON "RoadmapTask"("phaseId", "priority");
CREATE INDEX "RoadmapTask_phaseId_status_idx" ON "RoadmapTask"("phaseId", "status");

ALTER TABLE "ExecutionRoadmap" ADD CONSTRAINT "ExecutionRoadmap_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RoadmapPhase" ADD CONSTRAINT "RoadmapPhase_roadmapId_fkey" FOREIGN KEY ("roadmapId") REFERENCES "ExecutionRoadmap"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RoadmapTask" ADD CONSTRAINT "RoadmapTask_phaseId_fkey" FOREIGN KEY ("phaseId") REFERENCES "RoadmapPhase"("id") ON DELETE CASCADE ON UPDATE CASCADE;
