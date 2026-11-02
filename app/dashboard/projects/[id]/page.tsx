import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer, PageHeader } from "@/components/dashboard";
import { ProjectDetail } from "@/components/projects/project-detail";
import { getProjectById } from "@/app/dashboard/projects/actions";
import { getAnalysis, getAnalysisHistory } from "@/app/dashboard/projects/[id]/analysis/actions";
import { getLeanCanvas, getLeanCanvasHistory } from "@/app/dashboard/projects/[id]/lean-canvas/actions";
import { getPersonas, getPersonaVersionHistory } from "@/app/dashboard/projects/[id]/personas/actions";
import { getCompetitorAnalysis, getCompetitorVersionHistory } from "@/app/dashboard/projects/[id]/competitors/actions";
import { getStrategyAnalysis, getStrategyVersionHistory } from "@/app/dashboard/projects/[id]/strategy/actions";
import { getMarketOpportunityAnalysis, getMarketOpportunityVersionHistory } from "@/app/dashboard/projects/[id]/market-opportunity/actions";
import { getRoadmap, getRoadmapVersionHistory } from "@/app/dashboard/projects/[id]/roadmap/actions";
import { getReports } from "@/app/dashboard/projects/[id]/reports/actions";
import { getHealthDashboard } from "@/app/dashboard/projects/[id]/health/actions";
import { getAnalytics } from "@/app/dashboard/projects/[id]/analytics/actions";
import { getConversation, getConversations } from "@/app/dashboard/projects/[id]/copilot/actions";
import { strategyQuerySchema } from "@/lib/strategy/validation";
import { analysisQuerySchema } from "@/lib/analysis/validation";
import { leanCanvasQuerySchema } from "@/lib/lean-canvas/validation";
import { personaQuerySchema } from "@/lib/personas/validation";
import { z } from "zod";
import { roadmapQuerySchema } from "@/lib/roadmap/validation";

const competitorQuerySchema = z.object({
  competitorVersion: z.coerce.number().optional(),
});

type ProjectDetailsPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ProjectDetailsPage({ params, searchParams }: ProjectDetailsPageProps) {
  const { id } = await params;
  const rawSearchParams = (await searchParams) ?? {};
  const query = analysisQuerySchema.parse(rawSearchParams);
  const canvasQuery = leanCanvasQuerySchema.parse(rawSearchParams);
  const personaQuery = personaQuerySchema.parse(rawSearchParams);
  const competitorQuery = competitorQuerySchema.parse(rawSearchParams);
  const strategyQuery = strategyQuerySchema.parse(rawSearchParams);
  const marketOpportunityVersion = z.coerce.number().int().min(1).optional().catch(undefined).parse(asSingleValue(rawSearchParams.moVersion));
  const roadmapQuery = roadmapQuerySchema.parse(rawSearchParams);
  const tab = asSingleValue(rawSearchParams.tab);
  const copilotConversationId = asSingleValue(rawSearchParams.conversation);
  const project = await getProjectById(id);

  if (!project) notFound();

  const [
    analysis,
    analysisHistory,
    leanCanvas,
    leanCanvasHistory,
    compareLeanCanvas,
    personas,
    personaVersionHistory,
    competitorAnalysis,
    competitorVersionHistory,
    strategyAnalysis,
    strategyVersionHistory,
    marketOpportunityAnalysis,
    marketOpportunityVersionHistory,
    roadmap,
    roadmapVersionHistory,
    compareRoadmap,
    reports,
    healthDashboard,
    analytics,
    copilotConversations,
  ] = await Promise.all([
    getAnalysis(id, query.version),
    getAnalysisHistory(id),
    getLeanCanvas(id, canvasQuery.canvasVersion),
    getLeanCanvasHistory(id),
    canvasQuery.compareVersion ? getLeanCanvas(id, canvasQuery.compareVersion) : Promise.resolve(null),
    getPersonas(id, { personaVersion: personaQuery.personaVersion }),
    getPersonaVersionHistory(id),
    getCompetitorAnalysis(id, competitorQuery.competitorVersion),
    getCompetitorVersionHistory(id),
    getStrategyAnalysis(id, strategyQuery.strategyVersion),
    getStrategyVersionHistory(id),
    getMarketOpportunityAnalysis(id, marketOpportunityVersion),
    getMarketOpportunityVersionHistory(id),
    getRoadmap(id, roadmapQuery.roadmapVersion),
    getRoadmapVersionHistory(id),
    roadmapQuery.compareRoadmapVersion ? getRoadmap(id, roadmapQuery.compareRoadmapVersion) : Promise.resolve(null),
    getReports(id),
    getHealthDashboard(id),
    getAnalytics(id),
    getConversations(id),
  ]);
  const initialCopilotConversation = copilotConversationId
    ? await getConversation(id, copilotConversationId)
    : copilotConversations[0]?.id
      ? await getConversation(id, copilotConversations[0].id)
      : null;

  const currentPersonaVersion = personaQuery.personaVersion ?? personaVersionHistory[0];
  const currentCompetitorVersion = competitorQuery.competitorVersion ?? competitorVersionHistory[0]?.analysisVersion;
  const currentStrategyVersion = strategyQuery.strategyVersion ?? strategyVersionHistory[0]?.analysisVersion;
  const currentMarketOpportunityVersion = marketOpportunityVersion ?? marketOpportunityVersionHistory[0]?.analysisVersion;
  const currentRoadmapVersion = roadmapQuery.roadmapVersion ?? roadmapVersionHistory[0]?.analysisVersion;
  const defaultTab = isProjectTab(tab) ? tab : "overview";

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Project"
        title={project.startupName}
        description={project.tagline}
        breadcrumbs={[
          { label: "Projects", href: "/dashboard/projects" },
          { label: project.startupName },
        ]}
        action={
          <Button asChild variant="outline" size="sm" className="gap-2">
            <Link href="/dashboard/projects">
              <ArrowLeft className="h-4 w-4" />
              Back to projects
            </Link>
          </Button>
        }
      />
      <ProjectDetail
        project={project}
        analysis={analysis}
        analysisHistory={analysisHistory}
        selectedAnalysisVersion={query.version}
        leanCanvas={leanCanvas}
        leanCanvasHistory={leanCanvasHistory}
        selectedCanvasVersion={canvasQuery.canvasVersion}
        compareCanvasVersion={canvasQuery.compareVersion}
        compareLeanCanvas={compareLeanCanvas}
        personas={personas}
        personaVersionHistory={personaVersionHistory}
        currentPersonaVersion={currentPersonaVersion}
        competitorAnalysis={competitorAnalysis}
        competitorVersionHistory={competitorVersionHistory}
        currentCompetitorVersion={currentCompetitorVersion}
        strategyAnalysis={strategyAnalysis}
        strategyVersionHistory={strategyVersionHistory}
        currentStrategyVersion={currentStrategyVersion}
        marketOpportunityAnalysis={marketOpportunityAnalysis}
        marketOpportunityVersionHistory={marketOpportunityVersionHistory}
        currentMarketOpportunityVersion={currentMarketOpportunityVersion}
        roadmap={roadmap}
        roadmapVersionHistory={roadmapVersionHistory}
        currentRoadmapVersion={currentRoadmapVersion}
        compareRoadmap={compareRoadmap}
        reports={reports}
        healthDashboard={healthDashboard}
        analytics={analytics}
        copilotConversations={copilotConversations}
        initialCopilotConversation={initialCopilotConversation}
        defaultTab={defaultTab}
      />
    </PageContainer>
  );
}

function asSingleValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function isProjectTab(value: string | undefined): value is "overview" | "analysis" | "lean-canvas" | "personas" | "competitors" | "strategy" | "market-opportunity" | "roadmap" | "reports" | "health" | "analytics" | "copilot" {
  return Boolean(value && ["overview", "analysis", "lean-canvas", "personas", "competitors", "strategy", "market-opportunity", "roadmap", "reports", "health", "analytics", "copilot"].includes(value));
}
