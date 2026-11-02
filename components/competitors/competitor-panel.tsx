"use client";

import {
  AlertTriangle,
  ArrowRight,
  BarChart,
  CheckCircle2,
  Clock3,
  Copy,
  Globe2,
  LineChart,
  Loader2,
  Pencil,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Undo2,
  X,
  XCircle,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  updateCompetitorAction,
  deleteCompetitorAction,
  restoreCompetitorAnalysisVersionAction,
} from "@/app/dashboard/projects/[id]/competitors/actions";
import { createJob } from "@/app/dashboard/jobs/actions";
import { formatProjectDate } from "@/lib/projects/utils";
import type { SerializedCompetitorAnalysis, SerializedCompetitor } from "@/lib/competitors/utils";
import { cn } from "@/lib/utils";

// ── Types ────────────────────────────────────────────────────────────────────

type CompetitorPanelProps = {
  projectId: string;
  analysis: SerializedCompetitorAnalysis | null;
  versionHistory: { analysisVersion: number; createdAt: string; generatedByAI: boolean }[];
  currentVersion: number | undefined;
  isProjectDeleted: boolean;
};

// ── Main Panel ───────────────────────────────────────────────────────────────

export function CompetitorPanel({
  projectId,
  analysis,
  versionHistory,
  currentVersion,
  isProjectDeleted,
}: CompetitorPanelProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("All");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  const generateMutation = useMutation({
    mutationFn: () => createJob({ projectId, jobType: "GenerateCompetitorAnalysis" }),
    onMutate: () => setErrorMessage(null),
    onSuccess: async (result) => {
      if (!result.success) {
        setErrorMessage(result.error ?? null);
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ["competitor-analysis", projectId] });
      router.refresh();
    },
  });

  const filteredCompetitors = analysis?.competitors.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          c.description.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === "All" || c.competitorType === filterType;
    return matchesSearch && matchesType;
  }) || [];

  return (
    <div className="space-y-6">
      <CompetitorToolbar
        projectId={projectId}
        analysis={analysis}
        versionHistory={versionHistory}
        currentVersion={currentVersion}
        isGenerating={generateMutation.isPending}
        onGenerate={() => generateMutation.mutate()}
        errorMessage={errorMessage}
        isProjectDeleted={isProjectDeleted}
        search={search}
        onSearchChange={setSearch}
        filterType={filterType}
        onFilterChange={setFilterType}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {!analysis && !generateMutation.isPending && (
        <EmptyState
          isProjectDeleted={isProjectDeleted}
          onGenerate={() => generateMutation.mutate()}
        />
      )}

      {analysis && (
        <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <MarketOverviewCard analysis={analysis} />
            
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold tracking-tight">Competitor Landscape ({filteredCompetitors.length})</h3>
            </div>

            {viewMode === "grid" ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCompetitors.map((competitor) => (
                  <CompetitorCard key={competitor.id} competitor={competitor} projectId={projectId} />
                ))}
              </div>
            ) : (
              <CompetitorComparisonTable competitors={filteredCompetitors} />
            )}
            
            {filteredCompetitors.length === 0 && (
              <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border/50 text-muted-foreground">
                No competitors found matching your search.
              </div>
            )}
          </div>
          <div className="space-y-6">
            <VersionHistoryPanel
              projectId={projectId}
              versionHistory={versionHistory}
              currentVersion={currentVersion}
              latestVersion={analysis.analysisVersion}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ── Components ───────────────────────────────────────────────────────────────

function CompetitorToolbar({
  projectId,
  analysis,
  versionHistory,
  currentVersion,
  isGenerating,
  onGenerate,
  errorMessage,
  isProjectDeleted,
  search,
  onSearchChange,
  filterType,
  onFilterChange,
  viewMode,
  onViewModeChange,
}: {
  projectId: string;
  analysis: SerializedCompetitorAnalysis | null;
  versionHistory: { analysisVersion: number; createdAt: string; generatedByAI: boolean }[];
  currentVersion: number | undefined;
  isGenerating: boolean;
  onGenerate: () => void;
  errorMessage: string | null;
  isProjectDeleted: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  filterType: string;
  onFilterChange: (val: string) => void;
  viewMode: "grid" | "table";
  onViewModeChange: (val: "grid" | "table") => void;
}) {
  const router = useRouter();

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Market & Competitors</h2>
          <p className="text-sm text-muted-foreground">
            Analyze your market landscape and competitive threats.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {analysis && (
            <>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search competitors..."
                  className="w-48 pl-9 bg-card/50"
                  value={search}
                  onChange={(e) => onSearchChange(e.target.value)}
                />
              </div>
              <Select value={filterType} onValueChange={onFilterChange}>
                <SelectTrigger className="w-[140px] bg-card/50">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Types</SelectItem>
                  <SelectItem value="Direct">Direct</SelectItem>
                  <SelectItem value="Indirect">Indirect</SelectItem>
                  <SelectItem value="Replacement">Replacement</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex rounded-md border border-input overflow-hidden">
                <Button 
                  variant={viewMode === "grid" ? "secondary" : "ghost"} 
                  size="icon" 
                  className="h-9 w-9 rounded-none border-r border-input"
                  onClick={() => onViewModeChange("grid")}
                >
                  <div className="grid grid-cols-2 gap-0.5">
                    <div className="h-2 w-2 bg-current rounded-sm"></div>
                    <div className="h-2 w-2 bg-current rounded-sm"></div>
                    <div className="h-2 w-2 bg-current rounded-sm"></div>
                    <div className="h-2 w-2 bg-current rounded-sm"></div>
                  </div>
                </Button>
                <Button 
                  variant={viewMode === "table" ? "secondary" : "ghost"} 
                  size="icon"
                  className="h-9 w-9 rounded-none"
                  onClick={() => onViewModeChange("table")}
                >
                  <div className="flex flex-col gap-0.5 w-4">
                    <div className="h-1 w-full bg-current rounded-sm"></div>
                    <div className="h-1 w-full bg-current rounded-sm"></div>
                    <div className="h-1 w-full bg-current rounded-sm"></div>
                  </div>
                </Button>
              </div>
            </>
          )}

          <Button
            onClick={onGenerate}
            disabled={isGenerating || isProjectDeleted}
            className="gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-md shadow-violet-500/20"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> {analysis ? "Regenerate" : "Generate Analysis"}
              </>
            )}
          </Button>
        </div>
      </div>
      {errorMessage && (
        <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive flex items-start gap-2 border border-destructive/20">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
          <p>{errorMessage}</p>
        </div>
      )}
    </div>
  );
}

function EmptyState({ isProjectDeleted, onGenerate }: { isProjectDeleted: boolean; onGenerate: () => void }) {
  return (
    <Card className="border-dashed border-border/60 bg-card/40">
      <CardContent className="flex flex-col items-center justify-center p-12 text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-violet-500/10 ring-1 ring-violet-500/20">
          <Target className="h-10 w-10 text-violet-500" />
        </div>
        <h3 className="mb-2 text-xl font-bold">No Competitor Analysis Yet</h3>
        <p className="mb-6 max-w-md text-muted-foreground">
          Generate an AI-powered market landscape report to discover your direct and indirect competitors, 
          understand market sizing, and identify key trends and risks.
        </p>
        <Button
          onClick={onGenerate}
          disabled={isProjectDeleted}
          size="lg"
          className="gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-xl shadow-violet-500/20 hover:scale-105 transition-all"
        >
          <Sparkles className="h-5 w-5" /> Generate Market Analysis
        </Button>
      </CardContent>
    </Card>
  );
}

function MarketOverviewCard({ analysis }: { analysis: SerializedCompetitorAnalysis }) {
  return (
    <Card className="border-border/60 bg-card/50 shadow-sm overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <Globe2 className="w-64 h-64" />
      </div>
      <CardHeader className="pb-4 relative z-10">
        <CardTitle className="text-xl flex items-center gap-2">
          <BarChart className="h-5 w-5 text-violet-500" /> Market Landscape
        </CardTitle>
      </CardHeader>
      <CardContent className="relative z-10 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="glass rounded-xl p-4 border border-white/5">
            <p className="text-sm font-medium text-muted-foreground mb-1">Market Size</p>
            <p className="text-lg font-bold text-foreground">{analysis.marketSize}</p>
          </div>
          <div className="glass rounded-xl p-4 border border-white/5">
            <p className="text-sm font-medium text-muted-foreground mb-1">Growth Rate (CAGR)</p>
            <p className="text-lg font-bold text-foreground flex items-center gap-2">
              <LineChart className="h-4 w-4 text-emerald-500" /> {analysis.growthRate}
            </p>
          </div>
        </div>
        
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Market Overview</h4>
          <p className="text-sm leading-relaxed">{analysis.marketOverview}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-blue-500" /> Key Trends
            </h4>
            <ul className="space-y-2">
              {analysis.keyTrends.map((trend, i) => (
                <li key={i} className="text-sm flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                  <span className="text-muted-foreground">{trend}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-orange-500" /> Barriers to Entry
            </h4>
            <ul className="space-y-2">
              {analysis.barriersToEntry.map((barrier, i) => (
                <li key={i} className="text-sm flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0" />
                  <span className="text-muted-foreground">{barrier}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 pt-4 border-t border-border/50">
          <div>
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 text-destructive" /> Risks
            </h4>
            <ul className="space-y-2">
              {analysis.risks.map((risk, i) => (
                <li key={i} className="text-sm flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-destructive mt-1.5 shrink-0" />
                  <span className="text-muted-foreground">{risk}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Target className="h-3.5 w-3.5 text-emerald-500" /> Strategic Recommendations
            </h4>
            <ul className="space-y-2">
              {analysis.recommendations.map((rec, i) => (
                <li key={i} className="text-sm flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <span className="text-muted-foreground">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CompetitorCard({ competitor, projectId }: { competitor: SerializedCompetitor; projectId: string }) {
  const [isEditing, setIsEditing] = useState(false);
  // We can add inline editing later if needed, for now just display
  
  const typeColor = 
    competitor.competitorType === "Direct" ? "bg-red-500/10 text-red-500 border-red-500/20" :
    competitor.competitorType === "Indirect" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
    "bg-blue-500/10 text-blue-500 border-blue-500/20";
    
  const threatIcon = 
    competitor.threatLevel === "Critical" ? <AlertTriangle className="h-3 w-3 text-red-500" /> :
    competitor.threatLevel === "High" ? <ShieldAlert className="h-3 w-3 text-orange-500" /> :
    competitor.threatLevel === "Medium" ? <ShieldAlert className="h-3 w-3 text-yellow-500" /> :
    <ShieldCheck className="h-3 w-3 text-emerald-500" />;

  return (
    <Card className="flex flex-col border-border/50 bg-card hover:border-violet-500/30 transition-colors shadow-sm group">
      <CardHeader className="pb-3 border-b border-border/50">
        <div className="flex justify-between items-start gap-2 mb-2">
          <Badge variant="outline" className={typeColor}>
            {competitor.competitorType}
          </Badge>
          <Badge variant="secondary" className="gap-1 px-1.5 text-xs bg-muted/50">
            {threatIcon} <span className="font-medium">{competitor.threatLevel}</span>
          </Badge>
        </div>
        <CardTitle className="text-lg line-clamp-1 group-hover:text-violet-400 transition-colors">
          {competitor.name}
        </CardTitle>
        <p className="text-xs text-muted-foreground line-clamp-2 mt-1 min-h-[32px]">
          {competitor.description}
        </p>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-4 text-sm space-y-4">
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Value Prop</p>
          <p className="line-clamp-2 text-foreground/80">{competitor.valueProposition}</p>
        </div>
        
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Target</p>
          <p className="line-clamp-1 text-foreground/80">{competitor.targetAudience}</p>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-auto pt-4">
          <div>
            <p className="text-xs font-semibold text-emerald-500 mb-1 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> Strengths
            </p>
            <ul className="text-xs text-muted-foreground space-y-0.5">
              {competitor.strengths.slice(0, 2).map((s, i) => (
                <li key={i} className="line-clamp-1">• {s}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-destructive mb-1 flex items-center gap-1">
              <XCircle className="h-3 w-3" /> Weaknesses
            </p>
            <ul className="text-xs text-muted-foreground space-y-0.5">
              {competitor.weaknesses.slice(0, 2).map((w, i) => (
                <li key={i} className="line-clamp-1">• {w}</li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CompetitorComparisonTable({ competitors }: { competitors: SerializedCompetitor[] }) {
  return (
    <div className="rounded-xl border border-border/50 bg-card overflow-x-auto shadow-sm">
      <table className="w-full text-sm text-left">
        <thead className="text-xs uppercase bg-muted/50 border-b border-border/50">
          <tr>
            <th className="px-4 py-3 font-medium">Competitor</th>
            <th className="px-4 py-3 font-medium w-24">Type</th>
            <th className="px-4 py-3 font-medium w-24">Threat</th>
            <th className="px-4 py-3 font-medium min-w-[200px]">Value Proposition</th>
            <th className="px-4 py-3 font-medium min-w-[150px]">Pricing</th>
            <th className="px-4 py-3 font-medium min-w-[150px]">Market Share</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {competitors.map((c) => (
            <tr key={c.id} className="hover:bg-muted/20 transition-colors">
              <td className="px-4 py-3 font-medium text-foreground whitespace-nowrap">
                {c.name}
              </td>
              <td className="px-4 py-3">
                <Badge variant="outline" className={
                  c.competitorType === "Direct" ? "border-red-500/20 text-red-500 bg-red-500/5" :
                  c.competitorType === "Indirect" ? "border-amber-500/20 text-amber-500 bg-amber-500/5" :
                  "border-blue-500/20 text-blue-500 bg-blue-500/5"
                }>{c.competitorType}</Badge>
              </td>
              <td className="px-4 py-3">
                <span className={cn(
                  "flex items-center text-xs font-medium gap-1",
                  c.threatLevel === "Critical" ? "text-red-500" :
                  c.threatLevel === "High" ? "text-orange-500" :
                  c.threatLevel === "Medium" ? "text-yellow-500" : "text-emerald-500"
                )}>
                  {c.threatLevel}
                </span>
              </td>
              <td className="px-4 py-3 text-muted-foreground line-clamp-2 min-w-[200px]" title={c.valueProposition}>
                {c.valueProposition}
              </td>
              <td className="px-4 py-3 text-muted-foreground truncate max-w-[150px]" title={c.pricingStrategy}>
                {c.pricingStrategy}
              </td>
              <td className="px-4 py-3 text-muted-foreground truncate max-w-[150px]" title={c.marketShare}>
                {c.marketShare}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function VersionHistoryPanel({
  projectId,
  versionHistory,
  currentVersion,
  latestVersion,
}: {
  projectId: string;
  versionHistory: { analysisVersion: number; createdAt: string; generatedByAI: boolean }[];
  currentVersion: number | undefined;
  latestVersion: number;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isRestoring, setIsRestoring] = useState(false);

  const handleRestore = async (version: number) => {
    if (!confirm(`Restore version ${version}? This will create a new version based on v${version}.`)) return;
    setIsRestoring(true);
    try {
      const res = await restoreCompetitorAnalysisVersionAction(projectId, version);
      if (res.success) {
        await queryClient.invalidateQueries({ queryKey: ["competitor-analysis", projectId] });
        router.push(`/dashboard/projects/${projectId}?tab=competitors`);
        router.refresh();
      }
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <Card className="border-border/60 bg-card/50 shadow-sm sticky top-24">
      <CardHeader className="pb-4">
        <CardTitle className="text-sm flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-muted-foreground" />
          Version History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 relative before:absolute before:inset-0 before:ml-2.5 before:w-px before:bg-border/60">
          {versionHistory.map((v: { analysisVersion: number; createdAt: string; generatedByAI: boolean }, i: number) => {
            const isCurrent = currentVersion ? v.analysisVersion === currentVersion : v.analysisVersion === latestVersion;
            
            return (
              <div key={v.analysisVersion} className="relative pl-8 group">
                <div className={cn(
                  "absolute left-1.5 top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-background",
                  isCurrent ? "bg-violet-500" : "bg-muted-foreground/30"
                )} />
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className={cn("text-sm font-medium", isCurrent ? "text-violet-400" : "text-foreground")}>
                      Version {v.analysisVersion}
                    </span>
                    {v.analysisVersion !== latestVersion && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 text-xs px-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleRestore(v.analysisVersion)}
                        disabled={isRestoring}
                      >
                        <Undo2 className="h-3 w-3 mr-1" /> Restore
                      </Button>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                    {formatProjectDate(v.createdAt)}
                    {v.generatedByAI && <Sparkles className="h-3 w-3 text-violet-500/70" />}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
