"use client";

import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Lightbulb,
  Loader2,
  MessageSquareText,
  ShieldAlert,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { deleteAnalysisVersion } from "@/app/dashboard/projects/[id]/analysis/actions";
import { createJob } from "@/app/dashboard/jobs/actions";
import { formatAnalysisDate, type SerializedStartupAnalysis } from "@/lib/analysis/utils";
import { cn } from "@/lib/utils";

type StartupAnalysisPanelProps = {
  projectId: string;
  analysis: SerializedStartupAnalysis | null;
  history: SerializedStartupAnalysis[];
  selectedVersion?: number;
  isProjectDeleted: boolean;
};

const sectionCards = [
  { key: "executiveSummary", title: "Executive Summary", icon: BrainCircuit },
  { key: "problemStatement", title: "Problem", icon: AlertTriangle },
  { key: "solutionOverview", title: "Solution", icon: Lightbulb },
  { key: "targetAudience", title: "Audience", icon: Users },
  { key: "valueProposition", title: "Value Proposition", icon: Trophy },
  { key: "marketOpportunity", title: "Market Opportunity", icon: Target },
  { key: "competitiveAdvantage", title: "Competitive Advantage", icon: ShieldAlert },
] as const;

export function StartupAnalysisPanel({ projectId, analysis, history, selectedVersion, isProjectDeleted }: StartupAnalysisPanelProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const latestVersion = history[0]?.analysisVersion;

  const generateMutation = useMutation({
    mutationFn: () => createJob({ projectId, jobType: "GenerateStartupAnalysis" }),
    onMutate: () => setErrorMessage(null),
    onSuccess: async (result) => {
      if (!result.success) {
        setErrorMessage(result.error);
        return;
      }

      await queryClient.invalidateQueries({ queryKey: ["analysis", projectId] });
      router.refresh();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (version: number) => deleteAnalysisVersion(projectId, version),
    onSuccess: async (result) => {
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }

      await queryClient.invalidateQueries({ queryKey: ["analysis", projectId] });
      router.push(`/dashboard/projects/${projectId}?tab=analysis`);
      router.refresh();
    },
  });

  const status = useMemo(() => {
    if (generateMutation.isPending) return "Generating";
    if (errorMessage) return "Failed";
    if (analysis) return "Completed";
    return "Not Generated";
  }, [analysis, errorMessage, generateMutation.isPending]);

  return (
    <div className="space-y-6">
      <Card className="border-border/70 bg-card/80 shadow-sm">
        <CardContent className="p-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                {generateMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">AI Startup Analyzer</h2>
                  <Badge variant={status === "Completed" ? "success" : status === "Failed" ? "destructive" : "outline"}>{status}</Badge>
                  {errorMessage && <Badge variant="outline">Retry Available</Badge>}
                </div>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Generate a structured Gemini analysis for this startup project. Previous versions remain available.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              {history.length > 0 && (
                <Select
                  value={String(selectedVersion ?? latestVersion ?? history[0].analysisVersion)}
                  onValueChange={(value) => router.push(`/dashboard/projects/${projectId}?tab=analysis&version=${value}`)}
                >
                  <SelectTrigger className="h-9 w-full bg-background sm:w-[180px]" aria-label="Select analysis version">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {history.map((item) => (
                      <SelectItem key={item.id} value={String(item.analysisVersion)}>
                        Version {item.analysisVersion}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Button
                type="button"
                onClick={() => generateMutation.mutate()}
                loading={generateMutation.isPending}
                disabled={isProjectDeleted}
                className="gap-2"
                aria-label={analysis ? "Regenerate AI analysis" : "Generate AI analysis"}
              >
                <Sparkles className="h-4 w-4" />
                {analysis ? "Regenerate" : "Generate Analysis"}
              </Button>
            </div>
          </div>

          {errorMessage && (
            <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
              {errorMessage}
            </div>
          )}

          {analysis && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <SummaryMetric label="Last Generated" value={formatAnalysisDate(analysis.generatedAt)} />
              <SummaryMetric label="Analysis Version" value={`Version ${analysis.analysisVersion}`} />
              <SummaryMetric label="Overall Score" value={`${analysis.overallScore}/100`} />
              <SummaryMetric label="Confidence Score" value={`${analysis.confidenceScore}/100`} />
            </div>
          )}
        </CardContent>
      </Card>

      {!analysis && !generateMutation.isPending && (
        <Card className="border-dashed border-border/80 bg-card/70 shadow-sm">
          <CardContent className="flex min-h-[260px] flex-col items-center justify-center p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-sm font-semibold">No AI analysis yet</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Generate the first analysis to capture a structured read on the idea, opportunity, risks, and next actions.
            </p>
            <Button type="button" onClick={() => generateMutation.mutate()} disabled={isProjectDeleted} className="mt-5 gap-2">
              <Sparkles className="h-4 w-4" />
              Generate Analysis
            </Button>
          </CardContent>
        </Card>
      )}

      {generateMutation.isPending && (
        <Card className="border-border/70 bg-card/80 shadow-sm">
          <CardContent className="flex min-h-[260px] flex-col items-center justify-center p-8 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
            <p className="mt-4 font-medium" aria-live="polite">
              Generating startup analysis
            </p>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Gemini is reviewing the project profile and returning structured JSON for validation.
            </p>
          </CardContent>
        </Card>
      )}

      {analysis && !generateMutation.isPending && (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <ScoreCard label="Overall Score" value={analysis.overallScore} />
            <ScoreCard label="Confidence Score" value={analysis.confidenceScore} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {sectionCards.map((section) => (
              <AnalysisTextCard key={section.key} title={section.title} icon={section.icon}>
                {analysis[section.key]}
              </AnalysisTextCard>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <AnalysisListCard title="Key Risks" icon={AlertTriangle} items={analysis.risks} />
            <AnalysisListCard title="Recommendations" icon={CheckCircle2} items={analysis.recommendations} />
          </div>

          <Card className="border-border/70 bg-card/80 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle className="text-base">Analysis History</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">Older versions stay available when you regenerate.</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={deleteMutation.isPending || history.length <= 1}
                onClick={() => deleteMutation.mutate(analysis.analysisVersion)}
                className="gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Delete Version
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {history.map((item) => (
                <Link
                  key={item.id}
                  href={`/dashboard/projects/${projectId}?tab=analysis&version=${item.analysisVersion}`}
                  className={cn(
                    "flex flex-col gap-2 rounded-lg border border-border/70 p-3 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:justify-between",
                    item.analysisVersion === analysis.analysisVersion && "border-primary/40 bg-primary/5"
                  )}
                >
                  <div>
                    <p className="text-sm font-medium">Version {item.analysisVersion}</p>
                    <p className="text-xs text-muted-foreground">{formatAnalysisDate(item.generatedAt)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <Badge variant="outline">Confidence {item.confidenceScore}/100</Badge>
                    <Badge variant="outline">Overall {item.overallScore}/100</Badge>
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function SummaryMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/70 bg-background/60 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}

function ScoreCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">{label}</p>
            <p className="mt-1 text-xs text-muted-foreground">Validated Gemini score</p>
          </div>
          <span className="text-2xl font-semibold">{value}</span>
        </div>
        <div className="mt-4 h-2 rounded-full bg-muted" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${value}%` }} />
        </div>
      </CardContent>
    </Card>
  );
}

function AnalysisTextCard({ title, icon: Icon, children }: { title: string; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-7 text-muted-foreground">{children}</p>
      </CardContent>
    </Card>
  );
}

function AnalysisListCard({ title, icon: Icon, items }: { title: string; icon: React.ComponentType<{ className?: string }>; items: string[] }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li key={`${item}-${index}`} className="flex gap-3 text-sm leading-6 text-muted-foreground">
              <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
