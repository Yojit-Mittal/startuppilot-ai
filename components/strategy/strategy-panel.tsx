"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  CheckCircle2,
  Clock3,
  Compass,
  FileSpreadsheet,
  Globe,
  Globe2,
  HelpCircle,
  Info,
  Lightbulb,
  LineChart,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
  Undo2,
  X,
  Zap,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { formatProjectDate } from "@/lib/projects/utils";

import {
  updateStrategyFrameworkAction,
  restoreStrategyVersionAction,
  deleteStrategyVersionAction,
} from "@/app/dashboard/projects/[id]/strategy/actions";
import { createJob } from "@/app/dashboard/jobs/actions";

import {
  SWOT_SECTIONS,
  BMC_SECTIONS,
  PESTEL_SECTIONS,
  type StrategyFramework,
} from "@/lib/strategy/constants";
import type {
  SerializedStrategicAnalysis,
  SerializedSWOT,
  SerializedBMC,
  SerializedPorter,
  SerializedPESTEL,
} from "@/lib/strategy/utils";

// ── Types ────────────────────────────────────────────────────────────────────

type StrategyPanelProps = {
  projectId: string;
  analysis: SerializedStrategicAnalysis | null;
  versionHistory: { analysisVersion: number; createdAt: string; generatedByAI: boolean }[];
  currentVersion: number | undefined;
  isProjectDeleted: boolean;
};

// ── Main Panel ───────────────────────────────────────────────────────────────

export function StrategyPanel({
  projectId,
  analysis,
  versionHistory,
  currentVersion,
  isProjectDeleted,
}: StrategyPanelProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<StrategyFramework>("swot");

  const generateMutation = useMutation({
    mutationFn: () => createJob({ projectId, jobType: "GenerateStrategy" }),
    onMutate: () => setErrorMessage(null),
    onSuccess: async (result) => {
      if (!result.success) {
        setErrorMessage(result.error ?? null);
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ["strategy-analysis", projectId] });
      router.refresh();
    },
  });

  return (
    <div className="space-y-6">
      <StrategyToolbar
        projectId={projectId}
        analysis={analysis}
        versionHistory={versionHistory}
        currentVersion={currentVersion}
        isGenerating={generateMutation.isPending}
        onGenerate={() => generateMutation.mutate()}
        errorMessage={errorMessage}
        isProjectDeleted={isProjectDeleted}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {!analysis && !generateMutation.isPending && (
        <EmptyState
          isProjectDeleted={isProjectDeleted}
          onGenerate={() => generateMutation.mutate()}
        />
      )}

      {analysis && (
        <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
          <div className="space-y-6">
            <StrategyDashboard analysis={analysis} activeTab={activeTab} projectId={projectId} />
          </div>
          <div className="space-y-6">
            <StrategyHistory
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

// ── Toolbar ──────────────────────────────────────────────────────────────────

function StrategyToolbar({
  projectId,
  analysis,
  versionHistory,
  currentVersion,
  isGenerating,
  onGenerate,
  errorMessage,
  isProjectDeleted,
  activeTab,
  onTabChange,
}: {
  projectId: string;
  analysis: SerializedStrategicAnalysis | null;
  versionHistory: { analysisVersion: number; createdAt: string; generatedByAI: boolean }[];
  currentVersion: number | undefined;
  isGenerating: boolean;
  onGenerate: () => void;
  errorMessage: string | null;
  isProjectDeleted: boolean;
  activeTab: StrategyFramework;
  onTabChange: (val: StrategyFramework) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">AI Strategic Intelligence</h2>
          <p className="text-sm text-muted-foreground">
            Unified strategic workspace integrating SWOT, Business Model Canvas, Porter's Forces & PESTEL.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <GenerateStrategyButton
            isGenerating={isGenerating}
            isProjectDeleted={isProjectDeleted}
            hasAnalysis={!!analysis}
            onGenerate={onGenerate}
          />
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive flex items-start gap-2 border border-destructive/20">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
          <p>{errorMessage}</p>
        </div>
      )}

      {analysis && (
        <Tabs value={activeTab} onValueChange={(val) => onTabChange(val as StrategyFramework)}>
          <TabsList className="grid w-full grid-cols-4 max-w-2xl bg-card/60 border border-border/50">
            <TabsTrigger value="swot" className="gap-2">
              <Target className="h-4 w-4 text-emerald-500" /> SWOT
            </TabsTrigger>
            <TabsTrigger value="businessModel" className="gap-2">
              <FileSpreadsheet className="h-4 w-4 text-violet-500" /> BMC
            </TabsTrigger>
            <TabsTrigger value="porterForces" className="gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-500" /> Porter's 5
            </TabsTrigger>
            <TabsTrigger value="pestel" className="gap-2">
              <Globe className="h-4 w-4 text-blue-500" /> PESTEL
            </TabsTrigger>
          </TabsList>
        </Tabs>
      )}
    </div>
  );
}

export function GenerateStrategyButton({
  isGenerating,
  isProjectDeleted,
  hasAnalysis,
  onGenerate,
}: {
  isGenerating: boolean;
  isProjectDeleted: boolean;
  hasAnalysis: boolean;
  onGenerate: () => void;
}) {
  return (
    <Button
      onClick={onGenerate}
      disabled={isGenerating || isProjectDeleted}
      className="gap-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white shadow-md shadow-emerald-500/20"
    >
      {isGenerating ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" /> Generating Strategy...
        </>
      ) : (
        <>
          <Sparkles className="h-4 w-4" /> {hasAnalysis ? "Regenerate Strategy" : "Generate Strategy Analysis"}
        </>
      )}
    </Button>
  );
}

function EmptyState({ isProjectDeleted, onGenerate }: { isProjectDeleted: boolean; onGenerate: () => void }) {
  return (
    <Card className="border-dashed border-border/60 bg-card/40">
      <CardContent className="flex flex-col items-center justify-center p-12 text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 ring-1 ring-emerald-500/20">
          <Compass className="h-10 w-10 text-emerald-500" />
        </div>
        <h3 className="mb-2 text-xl font-bold">No Strategic Analysis Yet</h3>
        <p className="mb-6 max-w-md text-muted-foreground">
          Generate an AI-powered strategic roadmap that combines SWOT analysis, Business Model Canvas, 
          Porter's Five Forces, and PESTEL macro-environmental framework in one single prompt.
        </p>
        <Button
          onClick={onGenerate}
          disabled={isProjectDeleted}
          size="lg"
          className="gap-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-xl shadow-emerald-500/20 hover:scale-105 transition-all"
        >
          <Sparkles className="h-5 w-5" /> Generate Strategy Workspace
        </Button>
      </CardContent>
    </Card>
  );
}

// ── Strategy Dashboard Orchestrator ──────────────────────────────────────────

export function StrategyDashboard({
  analysis,
  activeTab,
  projectId,
}: {
  analysis: SerializedStrategicAnalysis;
  activeTab: StrategyFramework;
  projectId: string;
}) {
  return (
    <div className="space-y-6">
      {activeTab === "swot" && analysis.swot && (
        <SWOTGrid swot={analysis.swot} projectId={projectId} />
      )}
      {activeTab === "businessModel" && analysis.businessModel && (
        <BusinessModelCanvasGrid bmc={analysis.businessModel} projectId={projectId} />
      )}
      {activeTab === "porterForces" && analysis.porterForces && (
        <FiveForcesCard porter={analysis.porterForces} projectId={projectId} />
      )}
      {activeTab === "pestel" && analysis.pestel && (
        <PESTELCard pestel={analysis.pestel} projectId={projectId} />
      )}
    </div>
  );
}

// ── Framework 1: SWOT Grid & Cards ──────────────────────────────────────────

export function SWOTGrid({ swot, projectId }: { swot: SerializedSWOT; projectId: string }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Target className="h-5 w-5 text-emerald-500" /> SWOT Analysis
          </h3>
          <p className="text-xs text-muted-foreground">Internal strengths & weaknesses alongside external opportunities & threats.</p>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <SWOTCard
          title="Strengths"
          items={swot.strengths}
          color="emerald"
          icon={<TrendingUp className="h-5 w-5 text-emerald-500" />}
          fieldKey="strengths"
          entityId={swot.id}
          projectId={projectId}
        />
        <SWOTCard
          title="Weaknesses"
          items={swot.weaknesses}
          color="red"
          icon={<TrendingDown className="h-5 w-5 text-red-500" />}
          fieldKey="weaknesses"
          entityId={swot.id}
          projectId={projectId}
        />
        <SWOTCard
          title="Opportunities"
          items={swot.opportunities}
          color="blue"
          icon={<Lightbulb className="h-5 w-5 text-blue-500" />}
          fieldKey="opportunities"
          entityId={swot.id}
          projectId={projectId}
        />
        <SWOTCard
          title="Threats"
          items={swot.threats}
          color="orange"
          icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
          fieldKey="threats"
          entityId={swot.id}
          projectId={projectId}
        />
      </div>
    </div>
  );
}

export function SWOTCard({
  title,
  items,
  color,
  icon,
  fieldKey,
  entityId,
  projectId,
}: {
  title: string;
  items: string[];
  color: "emerald" | "red" | "blue" | "orange";
  icon: React.ReactNode;
  fieldKey: string;
  entityId: string;
  projectId: string;
}) {
  const borderColors = {
    emerald: "hover:border-emerald-500/40 border-emerald-500/20 bg-emerald-500/5",
    red: "hover:border-red-500/40 border-red-500/20 bg-red-500/5",
    blue: "hover:border-blue-500/40 border-blue-500/20 bg-blue-500/5",
    orange: "hover:border-amber-500/40 border-amber-500/20 bg-amber-500/5",
  };

  const badgeColors = {
    emerald: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    red: "bg-red-500/10 text-red-500 border-red-500/20",
    blue: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    orange: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  };

  return (
    <Card className={cn("transition-colors shadow-sm", borderColors[color])}>
      <CardHeader className="pb-3 border-b border-border/40 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <CardTitle className="text-base">{title}</CardTitle>
        </div>
        <Badge variant="outline" className={badgeColors[color]}>
          {items.length} Points
        </Badge>
      </CardHeader>
      <CardContent className="p-4">
        <EditableList
          items={items}
          projectId={projectId}
          framework="swot"
          entityId={entityId}
          fieldKey={fieldKey}
          bulletColor={color}
        />
      </CardContent>
    </Card>
  );
}

// ── Framework 2: Business Model Canvas Grid & Sections ───────────────────────

export function BusinessModelCanvasGrid({ bmc, projectId }: { bmc: SerializedBMC; projectId: string }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-xl font-bold tracking-tight flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5 text-violet-500" /> Business Model Canvas
        </h3>
        <p className="text-xs text-muted-foreground">9 building blocks describing your value creation and capture.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        {/* Key Partners */}
        <BusinessModelSection
          title="Key Partners"
          items={bmc.keyPartners}
          entityId={bmc.id}
          fieldKey="keyPartners"
          projectId={projectId}
          className="md:col-span-1"
        />

        {/* Key Activities + Key Resources */}
        <div className="md:col-span-1 flex flex-col gap-4">
          <BusinessModelSection
            title="Key Activities"
            items={bmc.keyActivities}
            entityId={bmc.id}
            fieldKey="keyActivities"
            projectId={projectId}
          />
          <BusinessModelSection
            title="Key Resources"
            items={bmc.keyResources}
            entityId={bmc.id}
            fieldKey="keyResources"
            projectId={projectId}
          />
        </div>

        {/* Value Propositions */}
        <BusinessModelSection
          title="Value Propositions"
          items={bmc.valuePropositions}
          entityId={bmc.id}
          fieldKey="valuePropositions"
          projectId={projectId}
          className="md:col-span-1 border-violet-500/30 bg-violet-500/5"
        />

        {/* Customer Relationships + Channels */}
        <div className="md:col-span-1 flex flex-col gap-4">
          <BusinessModelSection
            title="Customer Relationships"
            items={bmc.customerRelationships}
            entityId={bmc.id}
            fieldKey="customerRelationships"
            projectId={projectId}
          />
          <BusinessModelSection
            title="Channels"
            items={bmc.channels}
            entityId={bmc.id}
            fieldKey="channels"
            projectId={projectId}
          />
        </div>

        {/* Customer Segments */}
        <BusinessModelSection
          title="Customer Segments"
          items={bmc.customerSegments}
          entityId={bmc.id}
          fieldKey="customerSegments"
          projectId={projectId}
          className="md:col-span-1"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <BusinessModelSection
          title="Cost Structure"
          items={bmc.costStructure}
          entityId={bmc.id}
          fieldKey="costStructure"
          projectId={projectId}
        />
        <BusinessModelSection
          title="Revenue Streams"
          items={bmc.revenueStreams}
          entityId={bmc.id}
          fieldKey="revenueStreams"
          projectId={projectId}
        />
      </div>
    </div>
  );
}

export function BusinessModelSection({
  title,
  items,
  entityId,
  fieldKey,
  projectId,
  className,
}: {
  title: string;
  items: string[];
  entityId: string;
  fieldKey: string;
  projectId: string;
  className?: string;
}) {
  return (
    <Card className={cn("border-border/50 bg-card/60 hover:border-violet-500/30 transition-colors shadow-sm", className)}>
      <CardHeader className="p-3 pb-2 border-b border-border/40">
        <CardTitle className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3 text-xs">
        <EditableList
          items={items}
          projectId={projectId}
          framework="businessModel"
          entityId={entityId}
          fieldKey={fieldKey}
          bulletColor="blue"
        />
      </CardContent>
    </Card>
  );
}

// ── Framework 3: Porter's Five Forces ───────────────────────────────────────

export function FiveForcesCard({ porter, projectId }: { porter: SerializedPorter; projectId: string }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold tracking-tight flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-amber-500" /> Porter's Five Forces
        </h3>
        <p className="text-xs text-muted-foreground">Industry structure and competitive pressure evaluation.</p>
      </div>

      <Card className="border-amber-500/30 bg-amber-500/5 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2 text-amber-500">
            <Zap className="h-4 w-4" /> Overall Industry Attractiveness
          </CardTitle>
        </CardHeader>
        <CardContent>
          <EditableText
            initialValue={porter.overallIndustryAttractiveness}
            projectId={projectId}
            framework="porterForces"
            entityId={porter.id}
            fieldKey="overallIndustryAttractiveness"
          />
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <ForceIndicator
          title="Competitive Rivalry"
          value={porter.competitiveRivalry}
          projectId={projectId}
          entityId={porter.id}
          fieldKey="competitiveRivalry"
        />
        <ForceIndicator
          title="Supplier Power"
          value={porter.supplierPower}
          projectId={projectId}
          entityId={porter.id}
          fieldKey="supplierPower"
        />
        <ForceIndicator
          title="Buyer Power"
          value={porter.buyerPower}
          projectId={projectId}
          entityId={porter.id}
          fieldKey="buyerPower"
        />
        <ForceIndicator
          title="Threat of Substitutes"
          value={porter.threatOfSubstitutes}
          projectId={projectId}
          entityId={porter.id}
          fieldKey="threatOfSubstitutes"
        />
        <ForceIndicator
          title="Threat of New Entrants"
          value={porter.threatOfNewEntrants}
          projectId={projectId}
          entityId={porter.id}
          fieldKey="threatOfNewEntrants"
          className="md:col-span-2"
        />
      </div>
    </div>
  );
}

export function ForceIndicator({
  title,
  value,
  projectId,
  entityId,
  fieldKey,
  className,
}: {
  title: string;
  value: string;
  projectId: string;
  entityId: string;
  fieldKey: string;
  className?: string;
}) {
  return (
    <Card className={cn("border-border/50 bg-card/60 hover:border-amber-500/30 transition-colors shadow-sm", className)}>
      <CardHeader className="pb-2 border-b border-border/40">
        <CardTitle className="text-sm font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <EditableText
          initialValue={value}
          projectId={projectId}
          framework="porterForces"
          entityId={entityId}
          fieldKey={fieldKey}
        />
      </CardContent>
    </Card>
  );
}

// ── Framework 4: PESTEL Analysis ─────────────────────────────────────────────

export function PESTELCard({ pestel, projectId }: { pestel: SerializedPESTEL; projectId: string }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold tracking-tight flex items-center gap-2">
          <Globe className="h-5 w-5 text-blue-500" /> PESTEL Analysis
        </h3>
        <p className="text-xs text-muted-foreground">Macro-environmental factors shaping your market entry and growth.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {PESTEL_SECTIONS.map((sec) => (
          <Card key={sec.key} className="border-border/50 bg-card/60 hover:border-blue-500/30 transition-colors shadow-sm">
            <CardHeader className="pb-2 border-b border-border/40 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                {sec.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <EditableList
                items={(pestel as unknown as Record<string, string[]>)[sec.key] || []}
                projectId={projectId}
                framework="pestel"
                entityId={pestel.id}
                fieldKey={sec.key}
                bulletColor="blue"
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ── Reusable Inline Editors ──────────────────────────────────────────────────

function EditableList({
  items: initialItems,
  projectId,
  framework,
  entityId,
  fieldKey,
  bulletColor = "emerald",
}: {
  items: string[];
  projectId: string;
  framework: StrategyFramework;
  entityId: string;
  fieldKey: string;
  bulletColor?: string;
}) {
  const [items, setItems] = useState<string[]>(initialItems);
  const [isEditing, setIsEditing] = useState(false);
  const [newItemText, setNewItemText] = useState("");
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: (updatedItems: string[]) =>
      updateStrategyFrameworkAction(projectId, framework, entityId, { [fieldKey]: updatedItems }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["strategy-analysis", projectId] });
    },
  });

  const handleItemChange = (index: number, val: string) => {
    const next = [...items];
    next[index] = val;
    setItems(next);
  };

  const handleRemove = (index: number) => {
    const next = items.filter((_, i) => i !== index);
    setItems(next);
    updateMutation.mutate(next);
  };

  const handleAdd = () => {
    if (!newItemText.trim()) return;
    const next = [...items, newItemText.trim()];
    setItems(next);
    setNewItemText("");
    updateMutation.mutate(next);
  };

  const handleSave = () => {
    setIsEditing(false);
    updateMutation.mutate(items);
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-end">
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
          onClick={() => setIsEditing(!isEditing)}
        >
          <Pencil className="h-3 w-3" />
        </Button>
      </div>

      {!isEditing ? (
        <ul className="space-y-1.5">
          {items.map((item, i) => (
            <li key={i} className="text-xs leading-relaxed flex items-start gap-2 text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-foreground/40 mt-1.5 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
          {items.length === 0 && (
            <p className="text-xs text-muted-foreground italic">No items listed.</p>
          )}
        </ul>
      ) : (
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-1">
              <Input
                value={item}
                onChange={(e) => handleItemChange(i, e.target.value)}
                className="h-7 text-xs bg-background/50"
              />
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-destructive"
                onClick={() => handleRemove(i)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
          <div className="flex items-center gap-1 pt-1">
            <Input
              placeholder="Add new item..."
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              className="h-7 text-xs bg-background/50"
            />
            <Button variant="secondary" size="sm" className="h-7 px-2 text-xs" onClick={handleAdd}>
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          <div className="flex justify-end pt-2">
            <Button size="sm" className="h-7 text-xs gap-1" onClick={handleSave} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />} Done
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function EditableText({
  initialValue,
  projectId,
  framework,
  entityId,
  fieldKey,
}: {
  initialValue: string;
  projectId: string;
  framework: StrategyFramework;
  entityId: string;
  fieldKey: string;
}) {
  const [value, setValue] = useState(initialValue);
  const [isEditing, setIsEditing] = useState(false);
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: (text: string) =>
      updateStrategyFrameworkAction(projectId, framework, entityId, { [fieldKey]: text }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["strategy-analysis", projectId] });
    },
  });

  const handleSave = () => {
    setIsEditing(false);
    updateMutation.mutate(value);
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-end">
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
          onClick={() => setIsEditing(!isEditing)}
        >
          <Pencil className="h-3 w-3" />
        </Button>
      </div>

      {!isEditing ? (
        <p className="text-xs leading-relaxed text-muted-foreground">{value}</p>
      ) : (
        <div className="space-y-2">
          <Textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="text-xs min-h-[80px] bg-background/50"
          />
          <div className="flex justify-end">
            <Button size="sm" className="h-7 text-xs gap-1" onClick={handleSave} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />} Save
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Version History Sidebar ──────────────────────────────────────────────────

export function StrategyHistory({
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
      const res = await restoreStrategyVersionAction(projectId, version);
      if (res.success) {
        await queryClient.invalidateQueries({ queryKey: ["strategy-analysis", projectId] });
        router.push(`/dashboard/projects/${projectId}?tab=strategy`);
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
          {versionHistory.map((v: { analysisVersion: number; createdAt: string; generatedByAI: boolean }) => {
            const isCurrent = currentVersion
              ? v.analysisVersion === currentVersion
              : v.analysisVersion === latestVersion;

            return (
              <div key={v.analysisVersion} className="relative pl-8 group">
                <div
                  className={cn(
                    "absolute left-1.5 top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-background",
                    isCurrent ? "bg-emerald-500" : "bg-muted-foreground/30"
                  )}
                />
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className={cn("text-sm font-medium", isCurrent ? "text-emerald-400" : "text-foreground")}>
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
                    {v.generatedByAI && <Sparkles className="h-3 w-3 text-emerald-500/70" />}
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
