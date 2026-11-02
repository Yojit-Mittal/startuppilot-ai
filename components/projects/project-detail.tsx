import Link from "next/link";
import { CalendarDays, ExternalLink, Globe2, Layers3, Pencil, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StartupAnalysisPanel } from "@/components/analysis/startup-analysis-panel";
import { LeanCanvasPanel } from "@/components/lean-canvas/lean-canvas-panel";
import { PersonaPanel } from "@/components/personas/persona-panel";
import { CompetitorPanel } from "@/components/competitors/competitor-panel";
import { StrategyPanel } from "@/components/strategy/strategy-panel";
import { MarketOpportunityPanel } from "@/components/market-opportunity";
import { RoadmapPanel } from "@/components/roadmap/roadmap-panel";
import { ReportCenter } from "@/components/reports";
import { StartupHealthDashboard } from "@/components/health";
import { AnalyticsDashboard } from "@/components/analytics";
import { CopilotPanel } from "@/components/copilot";
import { ProjectActions } from "@/components/projects/project-actions";
import type { SerializedStartupAnalysis } from "@/lib/analysis/utils";
import type { SerializedLeanCanvas } from "@/lib/lean-canvas/utils";
import type { SerializedPersona } from "@/lib/personas/utils";
import type { SerializedCompetitorAnalysis } from "@/lib/competitors/utils";
import type { SerializedStrategicAnalysis } from "@/lib/strategy/utils";
import type { SerializedMarketOpportunityAnalysis } from "@/lib/market-opportunity/utils";
import type { SerializedRoadmap } from "@/lib/roadmap/utils";
import type { ReportRequest } from "@/lib/reporting/validation";
import type { getHealthDashboard } from "@/app/dashboard/projects/[id]/health/actions";
import type { getAnalytics } from "@/app/dashboard/projects/[id]/analytics/actions";
import type { SerializedCopilotConversation, SerializedCopilotConversationSummary } from "@/app/dashboard/projects/[id]/copilot/actions";
import { formatProjectDate, getProjectInitials, type SerializedProject } from "@/lib/projects/utils";

type HealthDashboardData = Awaited<ReturnType<typeof getHealthDashboard>>;
type AnalyticsData = Awaited<ReturnType<typeof getAnalytics>>;
type CopilotConversations = SerializedCopilotConversationSummary[];
type CopilotConversation = SerializedCopilotConversation | null;

export function ProjectDetail({
  project,
  analysis,
  analysisHistory,
  selectedAnalysisVersion,
  leanCanvas,
  leanCanvasHistory,
  selectedCanvasVersion,
  compareCanvasVersion,
  compareLeanCanvas,
  personas,
  personaVersionHistory,
  currentPersonaVersion,
  competitorAnalysis,
  competitorVersionHistory,
  currentCompetitorVersion,
  strategyAnalysis,
  strategyVersionHistory,
  currentStrategyVersion,
  marketOpportunityAnalysis,
  marketOpportunityVersionHistory,
  currentMarketOpportunityVersion,
  roadmap,
  roadmapVersionHistory,
  currentRoadmapVersion,
  compareRoadmap,
  reports,
  healthDashboard,
  analytics,
  copilotConversations,
  initialCopilotConversation,
  defaultTab = "overview",
}: {
  project: SerializedProject;
  analysis: SerializedStartupAnalysis | null;
  analysisHistory: SerializedStartupAnalysis[];
  selectedAnalysisVersion?: number;
  leanCanvas: SerializedLeanCanvas | null;
  leanCanvasHistory: SerializedLeanCanvas[];
  selectedCanvasVersion?: number;
  compareCanvasVersion?: number;
  compareLeanCanvas: SerializedLeanCanvas | null;
  personas: SerializedPersona[];
  personaVersionHistory: number[];
  currentPersonaVersion: number | undefined;
  competitorAnalysis: SerializedCompetitorAnalysis | null;
  competitorVersionHistory: { analysisVersion: number; createdAt: string; generatedByAI: boolean }[];
  currentCompetitorVersion: number | undefined;
  strategyAnalysis: SerializedStrategicAnalysis | null;
  strategyVersionHistory: { analysisVersion: number; createdAt: string; generatedByAI: boolean }[];
  currentStrategyVersion: number | undefined;
  marketOpportunityAnalysis: SerializedMarketOpportunityAnalysis | null;
  marketOpportunityVersionHistory: { analysisVersion: number; createdAt: string; generatedByAI: boolean }[];
  currentMarketOpportunityVersion: number | undefined;
  roadmap: SerializedRoadmap | null;
  roadmapVersionHistory: { analysisVersion: number; createdAt: string; generatedByAI: boolean }[];
  currentRoadmapVersion: number | undefined;
  compareRoadmap: SerializedRoadmap | null;
  reports: Array<{ id: string; title: string; reportType: ReportRequest['reportType']; description: string; fileFormat: ReportRequest['fileFormat']; status: string; generatedAt: string }>;
  healthDashboard: HealthDashboardData;
  analytics: AnalyticsData;
  copilotConversations: CopilotConversations;
  initialCopilotConversation: CopilotConversation;
  defaultTab?: "overview" | "analysis" | "lean-canvas" | "personas" | "competitors" | "strategy" | "market-opportunity" | "roadmap" | "reports" | "health" | "analytics" | "copilot";
}) {
  const isDeleted = Boolean(project.deletedAt);

  return (
    <Tabs defaultValue={defaultTab} className="space-y-6">
      <TabsList aria-label="Project sections">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="analysis">AI Analysis</TabsTrigger>
        <TabsTrigger value="lean-canvas">Lean Canvas</TabsTrigger>
        <TabsTrigger value="personas">Customer Personas</TabsTrigger>
        <TabsTrigger value="competitors">Competitors</TabsTrigger>
        <TabsTrigger value="strategy">Strategy</TabsTrigger>
        <TabsTrigger value="market-opportunity">Market Opportunity</TabsTrigger>
        <TabsTrigger value="roadmap">Execution Roadmap</TabsTrigger>
        <TabsTrigger value="reports">Reports</TabsTrigger>
        <TabsTrigger value="health">Startup Health</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="copilot">AI Copilot</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <Card className="border-border/70 bg-card/80 shadow-sm">
              <CardContent className="p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-lg font-semibold text-primary">
                      {getProjectInitials(project.startupName)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-2xl font-semibold tracking-tight">{project.startupName}</h1>
                        <Badge variant={project.isArchived || isDeleted ? "outline" : "secondary"}>{isDeleted ? "Deleted" : project.isArchived ? "Archived" : project.status}</Badge>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{project.tagline}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline" size="sm" className="gap-2" disabled={isDeleted}>
                      <Link href={`/dashboard/projects/${project.id}/edit`}>
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Link>
                    </Button>
                    <ProjectActions projectId={project.id} isFavorite={project.isFavorite} isArchived={project.isArchived} isDeleted={isDeleted} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/70 bg-card/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">{project.description}</p>
              </CardContent>
            </Card>

            <Card className="border-border/70 bg-card/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">General information</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <InfoItem icon={Layers3} label="Industry" value={project.industry} />
                <InfoItem icon={Globe2} label="Country" value={project.country} />
                <InfoItem icon={ShieldCheck} label="Startup stage" value={project.startupStage} />
                <InfoItem icon={ExternalLink} label="Website" value={project.website ?? "Not added"} href={project.website ?? undefined} />
              </CardContent>
            </Card>
          </div>

          <aside className="space-y-6">
            <Card className="border-border/70 bg-card/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Metadata</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <InfoItem icon={CalendarDays} label="Created" value={formatProjectDate(project.createdAt)} />
                <InfoItem icon={CalendarDays} label="Last updated" value={formatProjectDate(project.updatedAt)} />
                <InfoItem icon={ShieldCheck} label="Project status" value={isDeleted ? "Deleted" : project.isArchived ? "Archived" : project.status} />
                {project.deletedAt && <InfoItem icon={CalendarDays} label="Deleted" value={formatProjectDate(project.deletedAt)} />}
              </CardContent>
            </Card>
          </aside>
        </div>
      </TabsContent>

      <TabsContent value="analysis">
        <StartupAnalysisPanel
          projectId={project.id}
          analysis={analysis}
          history={analysisHistory}
          selectedVersion={selectedAnalysisVersion}
          isProjectDeleted={isDeleted}
        />
      </TabsContent>

      <TabsContent value="lean-canvas">
        <LeanCanvasPanel
          projectId={project.id}
          canvas={leanCanvas}
          compareCanvas={compareLeanCanvas}
          history={leanCanvasHistory}
          selectedVersion={selectedCanvasVersion}
          compareVersion={compareCanvasVersion}
          isProjectDeleted={isDeleted}
        />
      </TabsContent>

      <TabsContent value="personas" className="mt-6">
        <PersonaPanel
          projectId={project.id}
          personas={personas}
          versionHistory={personaVersionHistory}
          currentVersion={currentPersonaVersion}
          isProjectDeleted={isDeleted}
        />
      </TabsContent>

      <TabsContent value="competitors" className="mt-6">
        <CompetitorPanel
          projectId={project.id}
          analysis={competitorAnalysis}
          versionHistory={competitorVersionHistory}
          currentVersion={currentCompetitorVersion}
          isProjectDeleted={isDeleted}
        />
      </TabsContent>

      <TabsContent value="strategy" className="mt-6">
        <StrategyPanel
          projectId={project.id}
          analysis={strategyAnalysis}
          versionHistory={strategyVersionHistory}
          currentVersion={currentStrategyVersion}
          isProjectDeleted={isDeleted}
        />
      </TabsContent>

      <TabsContent value="market-opportunity" className="mt-6">
        <MarketOpportunityPanel
          projectId={project.id}
          analysis={marketOpportunityAnalysis}
          versionHistory={marketOpportunityVersionHistory}
          currentVersion={currentMarketOpportunityVersion}
          isProjectDeleted={isDeleted}
        />
      </TabsContent>

      <TabsContent value="roadmap" className="mt-6">
        <RoadmapPanel
          projectId={project.id}
          roadmap={roadmap}
          versionHistory={roadmapVersionHistory}
          currentVersion={currentRoadmapVersion}
          compareRoadmap={compareRoadmap}
          isProjectDeleted={isDeleted}
        />
      </TabsContent>

      <TabsContent value="reports" className="mt-6">
        <ReportCenter projectId={project.id} reports={reports} isProjectDeleted={isDeleted} />
      </TabsContent>

      <TabsContent value="health" className="mt-6">
        <StartupHealthDashboard projectId={project.id} dashboard={healthDashboard} isProjectDeleted={isDeleted} />
      </TabsContent>

      <TabsContent value="analytics" className="mt-6">
        <AnalyticsDashboard projectId={project.id} analytics={analytics} isProjectDeleted={isDeleted} />
      </TabsContent>

      <TabsContent value="copilot" className="mt-6">
        <CopilotPanel
          projectId={project.id}
          conversations={copilotConversations}
          initialConversation={initialCopilotConversation}
          isProjectDeleted={isDeleted}
        />
      </TabsContent>
    </Tabs>
  );
}

function InfoItem({ icon: Icon, label, value, href }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; href?: string }) {
  const content = href ? (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
      {value}
      <ExternalLink className="h-3.5 w-3.5" />
    </a>
  ) : (
    value
  );

  return (
    <div className="flex items-start gap-3 rounded-lg border border-border/70 bg-background/60 p-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 break-words text-sm font-medium">{content}</p>
      </div>
    </div>
  );
}
