"use client";

import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock3, GitCompareArrows, History, Loader2, RotateCcw, Save, Sparkles, Trash2, Undo2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  deleteVersion,
  restoreVersion,
  saveLeanCanvas,
  updateLeanCanvas,
} from "@/app/dashboard/projects/[id]/lean-canvas/actions";
import { createJob } from "@/app/dashboard/jobs/actions";
import { LEAN_CANVAS_FIELDS, LEAN_CANVAS_SECTIONS, type LeanCanvasField } from "@/lib/lean-canvas/constants";
import { formatCanvasDate, type SerializedLeanCanvas } from "@/lib/lean-canvas/utils";
import type { LeanCanvasValues } from "@/lib/lean-canvas/validation";
import { cn } from "@/lib/utils";

type LeanCanvasPanelProps = {
  projectId: string;
  canvas: SerializedLeanCanvas | null;
  compareCanvas: SerializedLeanCanvas | null;
  history: SerializedLeanCanvas[];
  selectedVersion?: number;
  compareVersion?: number;
  isProjectDeleted: boolean;
};

export function LeanCanvasPanel({
  projectId,
  canvas,
  compareCanvas,
  history,
  selectedVersion,
  compareVersion,
  isProjectDeleted,
}: LeanCanvasPanelProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const latestVersion = history[0]?.analysisVersion;

  const generateMutation = useMutation({
    mutationFn: () => createJob({ projectId, jobType: "GenerateLeanCanvas" }),
    onMutate: () => setErrorMessage(null),
    onSuccess: async (result) => {
      if (!result.success) {
        setErrorMessage(result.error);
        return;
      }

      await queryClient.invalidateQueries({ queryKey: ["lean-canvas", projectId] });
      router.refresh();
    },
  });

  const status = useMemo(() => {
    if (generateMutation.isPending) return "Generating";
    if (errorMessage) return "Failed";
    if (canvas) return "Completed";
    return "Not Generated";
  }, [canvas, errorMessage, generateMutation.isPending]);

  return (
    <div className="space-y-6">
      <CanvasToolbar
        projectId={projectId}
        canvas={canvas}
        history={history}
        selectedVersion={selectedVersion}
        compareVersion={compareVersion}
        status={status}
        isGenerating={generateMutation.isPending}
        isProjectDeleted={isProjectDeleted}
        onGenerate={() => generateMutation.mutate()}
      />

      {errorMessage && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          {errorMessage}
        </div>
      )}

      {!canvas && !generateMutation.isPending && (
        <Card className="border-dashed border-border/80 bg-card/70 shadow-sm">
          <CardContent className="flex min-h-[280px] flex-col items-center justify-center p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-sm font-semibold">No Lean Canvas yet</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Generate a structured Lean Canvas from this project profile and the latest AI startup analysis.
            </p>
            <GenerateCanvasButton
              isGenerating={generateMutation.isPending}
              disabled={isProjectDeleted}
              onGenerate={() => generateMutation.mutate()}
              className="mt-5"
            />
          </CardContent>
        </Card>
      )}

      {generateMutation.isPending && (
        <Card className="border-border/70 bg-card/80 shadow-sm">
          <CardContent className="flex min-h-[280px] flex-col items-center justify-center p-8 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
            <p className="mt-4 font-medium" aria-live="polite">
              Generating Lean Canvas
            </p>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Gemini is producing the nine standard Lean Canvas blocks as structured JSON.
            </p>
          </CardContent>
        </Card>
      )}

      {canvas && !generateMutation.isPending && (
        <>
          <LeanCanvasEditor projectId={projectId} canvas={canvas} disabled={isProjectDeleted} />
          <VersionHistoryPanel
            projectId={projectId}
            canvas={canvas}
            compareCanvas={compareCanvas}
            history={history}
            compareVersion={compareVersion}
          />
        </>
      )}
    </div>
  );
}

export function CanvasToolbar({
  projectId,
  canvas,
  history,
  selectedVersion,
  compareVersion,
  status,
  isGenerating,
  isProjectDeleted,
  onGenerate,
}: {
  projectId: string;
  canvas: SerializedLeanCanvas | null;
  history: SerializedLeanCanvas[];
  selectedVersion?: number;
  compareVersion?: number;
  status: string;
  isGenerating: boolean;
  isProjectDeleted: boolean;
  onGenerate: () => void;
}) {
  const router = useRouter();
  const latestVersion = history[0]?.analysisVersion;

  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardContent className="p-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {isGenerating ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold">AI Lean Canvas</h2>
                <Badge variant={status === "Completed" ? "success" : status === "Failed" ? "destructive" : "outline"}>{status}</Badge>
                {canvas?.generatedByAI ? <Badge variant="outline">Generated by AI</Badge> : <Badge variant="outline">Edited</Badge>}
              </div>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                Generate, edit, compare, and restore Lean Canvas versions for this startup project.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {history.length > 0 && (
              <Select
                value={String(selectedVersion ?? latestVersion ?? history[0].analysisVersion)}
                onValueChange={(value) => router.push(`/dashboard/projects/${projectId}?tab=lean-canvas&canvasVersion=${value}${compareVersion ? `&compareVersion=${compareVersion}` : ""}`)}
              >
                <SelectTrigger className="h-9 w-full bg-background sm:w-[180px]" aria-label="Select Lean Canvas version">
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
            <GenerateCanvasButton isGenerating={isGenerating} disabled={isProjectDeleted} onGenerate={onGenerate} label={canvas ? "Regenerate" : "Generate Canvas"} />
          </div>
        </div>

        {canvas && (
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <SummaryMetric label="Version" value={`Version ${canvas.analysisVersion}`} />
            <SummaryMetric label="Last Saved" value={formatCanvasDate(canvas.updatedAt)} />
            <SummaryMetric label="Created" value={formatCanvasDate(canvas.createdAt)} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function GenerateCanvasButton({
  isGenerating,
  disabled,
  onGenerate,
  label = "Generate Canvas",
  className,
}: {
  isGenerating: boolean;
  disabled?: boolean;
  onGenerate: () => void;
  label?: string;
  className?: string;
}) {
  return (
    <Button type="button" onClick={onGenerate} loading={isGenerating} disabled={disabled} className={cn("gap-2", className)}>
      <Sparkles className="h-4 w-4" />
      {label}
    </Button>
  );
}

export function LeanCanvasEditor({ projectId, canvas, disabled }: { projectId: string; canvas: SerializedLeanCanvas; disabled: boolean }) {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<LeanCanvasValues>(() => toCanvasValues(canvas));
  const [lastSavedValues, setLastSavedValues] = useState<LeanCanvasValues>(() => toCanvasValues(canvas));
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<LeanCanvasField, string>>>({});
  const [saveState, setSaveState] = useState<"idle" | "dirty" | "saving" | "saved" | "error">("idle");
  const isDirty = JSON.stringify(values) !== JSON.stringify(lastSavedValues);

  useEffect(() => {
    const next = toCanvasValues(canvas);
    setValues(next);
    setLastSavedValues(next);
    setFieldErrors({});
    setSaveState("idle");
  }, [canvas.id]);

  const saveMutation = useMutation({
    mutationFn: (payload: LeanCanvasValues) => updateLeanCanvas(projectId, canvas.analysisVersion, payload),
    onMutate: () => setSaveState("saving"),
    onSuccess: async (result, payload) => {
      if (!result.ok) {
        setSaveState("error");
        setFieldErrors(toFieldErrors(result.fieldErrors));
        return;
      }

      setLastSavedValues(payload);
      setFieldErrors({});
      setSaveState("saved");
      await queryClient.invalidateQueries({ queryKey: ["lean-canvas", projectId] });
    },
    onError: () => setSaveState("error"),
  });

  useEffect(() => {
    if (!isDirty || disabled) return;
    setSaveState("dirty");

    const timeout = setTimeout(() => {
      saveMutation.mutate(values);
    }, 1200);

    return () => clearTimeout(timeout);
  }, [values, isDirty, disabled]);

  function updateField(field: LeanCanvasField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function manualSave() {
    saveMutation.mutate(values);
  }

  function undoChanges() {
    setValues(lastSavedValues);
    setFieldErrors({});
    setSaveState("idle");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-border/70 bg-card/80 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
          {saveState === "saving" && <Loader2 className="h-4 w-4 animate-spin" />}
          {saveState === "saved" && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
          {saveState === "dirty" && <Clock3 className="h-4 w-4 text-amber-500" />}
          {saveState === "error" && <Clock3 className="h-4 w-4 text-destructive" />}
          <span>
            {saveState === "saving"
              ? "Saving changes"
              : saveState === "saved"
                ? "Saved"
                : saveState === "dirty"
                  ? "Unsaved changes"
                  : saveState === "error"
                    ? "Save failed"
                    : "Ready to edit"}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={undoChanges} disabled={!isDirty || saveMutation.isPending} className="gap-2">
            <Undo2 className="h-4 w-4" />
            Undo Changes
          </Button>
          <Button type="button" size="sm" onClick={manualSave} disabled={!isDirty || saveMutation.isPending || disabled} loading={saveMutation.isPending} className="gap-2">
            <Save className="h-4 w-4" />
            Save
          </Button>
        </div>
      </div>

      <LeanCanvasGrid>
        {LEAN_CANVAS_SECTIONS.map((section) => (
          <CanvasCard key={section.key}>
            <CanvasSectionHeader title={section.title} description={section.description} icon={section.icon} />
            <EditableCanvasField
              label={section.title}
              value={values[section.key]}
              error={fieldErrors[section.key]}
              disabled={disabled}
              onChange={(value) => updateField(section.key, value)}
            />
          </CanvasCard>
        ))}
      </LeanCanvasGrid>
    </div>
  );
}

export function LeanCanvasGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{children}</div>;
}

export function CanvasCard({ children }: { children: React.ReactNode }) {
  return <Card className="min-h-[280px] border-border/70 bg-card/80 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">{children}</Card>;
}

export function CanvasSectionHeader({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <CardHeader className="space-y-0 pb-3">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
        </div>
      </div>
    </CardHeader>
  );
}

export function EditableCanvasField({
  label,
  value,
  error,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <CardContent>
      <Textarea
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className="min-h-[170px] resize-y bg-background/80 text-sm leading-6"
        aria-invalid={Boolean(error)}
      />
      {error && (
        <p className="mt-2 text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </CardContent>
  );
}

export function VersionHistoryPanel({
  projectId,
  canvas,
  compareCanvas,
  history,
  compareVersion,
}: {
  projectId: string;
  canvas: SerializedLeanCanvas;
  compareCanvas: SerializedLeanCanvas | null;
  history: SerializedLeanCanvas[];
  compareVersion?: number;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<string | null>(null);

  const restoreMutation = useMutation({
    mutationFn: (version: number) => restoreVersion(projectId, version),
    onSuccess: async (result) => {
      if (!result.ok) {
        setMessage(result.message);
        return;
      }

      await queryClient.invalidateQueries({ queryKey: ["lean-canvas", projectId] });
      router.push(`/dashboard/projects/${projectId}?tab=lean-canvas&canvasVersion=${result.analysisVersion}`);
      router.refresh();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (version: number) => deleteVersion(projectId, version),
    onSuccess: async (result) => {
      if (!result.ok) {
        setMessage(result.message);
        return;
      }

      await queryClient.invalidateQueries({ queryKey: ["lean-canvas", projectId] });
      router.push(`/dashboard/projects/${projectId}?tab=lean-canvas`);
      router.refresh();
    },
  });

  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4" />
            Version History
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">Compare, restore, or delete Lean Canvas versions.</p>
        </div>
        {history.length > 1 && (
          <Select
            value={compareVersion ? String(compareVersion) : "none"}
            onValueChange={(value) => {
              const compare = value === "none" ? "" : `&compareVersion=${value}`;
              router.push(`/dashboard/projects/${projectId}?tab=lean-canvas&canvasVersion=${canvas.analysisVersion}${compare}`);
            }}
          >
            <SelectTrigger className="h-9 w-full bg-background sm:w-[220px]" aria-label="Compare Lean Canvas version">
              <GitCompareArrows className="mr-2 h-4 w-4 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No comparison</SelectItem>
              {history
                .filter((item) => item.analysisVersion !== canvas.analysisVersion)
                .map((item) => (
                  <SelectItem key={item.id} value={String(item.analysisVersion)}>
                    Compare with version {item.analysisVersion}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {message && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
            {message}
          </div>
        )}

        {compareCanvas && <CanvasComparison current={canvas} previous={compareCanvas} />}

        <div className="space-y-2">
          {history.map((item) => (
            <div
              key={item.id}
              className={cn(
                "flex flex-col gap-3 rounded-lg border border-border/70 p-3 sm:flex-row sm:items-center sm:justify-between",
                item.analysisVersion === canvas.analysisVersion && "border-primary/40 bg-primary/5"
              )}
            >
              <Link
                href={`/dashboard/projects/${projectId}?tab=lean-canvas&canvasVersion=${item.analysisVersion}${compareVersion ? `&compareVersion=${compareVersion}` : ""}`}
                className="min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <p className="text-sm font-medium">Version {item.analysisVersion}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatCanvasDate(item.createdAt)} · {item.generatedByAI ? "Generated by AI" : "Edited or restored"}
                </p>
              </Link>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => restoreMutation.mutate(item.analysisVersion)}
                  disabled={restoreMutation.isPending}
                  className="gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Restore
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => deleteMutation.mutate(item.analysisVersion)}
                  disabled={deleteMutation.isPending || history.length <= 1}
                  className="gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function CanvasComparison({ current, previous }: { current: SerializedLeanCanvas; previous: SerializedLeanCanvas }) {
  return (
    <div className="rounded-lg border border-border/70 bg-background/60 p-4">
      <div className="mb-3 flex items-center gap-2">
        <GitCompareArrows className="h-4 w-4 text-primary" />
        <p className="text-sm font-semibold">
          Comparing version {current.analysisVersion} with version {previous.analysisVersion}
        </p>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {LEAN_CANVAS_SECTIONS.map((section) => (
          <div key={section.key} className="rounded-lg border border-border/70 bg-card/70 p-3">
            <p className="text-xs font-medium text-muted-foreground">{section.title}</p>
            <div className="mt-2 grid gap-2 md:grid-cols-2">
              <ComparisonText label={`Version ${current.analysisVersion}`} value={current[section.key]} />
              <ComparisonText label={`Version ${previous.analysisVersion}`} value={previous[section.key]} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ComparisonText({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-muted/30 p-2">
      <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 line-clamp-5 text-xs leading-5">{value}</p>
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

function toCanvasValues(canvas: SerializedLeanCanvas): LeanCanvasValues {
  return {
    problem: canvas.problem,
    customerSegments: canvas.customerSegments,
    uniqueValueProposition: canvas.uniqueValueProposition,
    solution: canvas.solution,
    channels: canvas.channels,
    revenueStreams: canvas.revenueStreams,
    costStructure: canvas.costStructure,
    keyMetrics: canvas.keyMetrics,
    unfairAdvantage: canvas.unfairAdvantage,
  };
}

function toFieldErrors(errors?: Record<string, string[]>): Partial<Record<LeanCanvasField, string>> {
  const result: Partial<Record<LeanCanvasField, string>> = {};
  if (!errors) return result;

  LEAN_CANVAS_FIELDS.forEach((field) => {
    result[field] = errors[field]?.[0];
  });

  return result;
}
