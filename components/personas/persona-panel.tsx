"use client";

import {
  BookOpen,
  CheckCircle2,
  Clock3,
  Copy,
  Loader2,
  Quote,
  RotateCcw,
  Save,
  Search,
  Smartphone,
  Sparkles,
  Target,
  Trash2,
  Undo2,
  Users,
  Zap,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  deletePersona,
  deletePersonaVersion,
  duplicatePersona,
  restorePersonaVersion,
  updatePersona,
} from "@/app/dashboard/projects/[id]/personas/actions";
import { createJob } from "@/app/dashboard/jobs/actions";
import { avatarColorFromSeed, personaInitials } from "@/lib/personas/constants";
import { formatPersonaDate, parseLines, type SerializedPersona } from "@/lib/personas/utils";
import type { PersonaUpdateValues } from "@/lib/personas/validation";
import { cn } from "@/lib/utils";

// ── Types ────────────────────────────────────────────────────────────────────

type PersonaPanelProps = {
  projectId: string;
  personas: SerializedPersona[];
  versionHistory: number[];
  currentVersion: number | undefined;
  isProjectDeleted: boolean;
};

// ── Main Panel ───────────────────────────────────────────────────────────────

export function PersonaPanel({
  projectId,
  personas,
  versionHistory,
  currentVersion,
  isProjectDeleted,
}: PersonaPanelProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const generateMutation = useMutation({
    mutationFn: () => createJob({ projectId, jobType: "GeneratePersonas" }),
    onMutate: () => setErrorMessage(null),
    onSuccess: async (result) => {
      if (!result.success) {
        setErrorMessage(result.error);
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ["personas", projectId] });
      router.refresh();
    },
  });

  const filteredPersonas = search.trim()
    ? personas.filter(
        (p) =>
          p.personaName.toLowerCase().includes(search.toLowerCase()) ||
          p.occupation.toLowerCase().includes(search.toLowerCase()) ||
          p.location.toLowerCase().includes(search.toLowerCase())
      )
    : personas;

  return (
    <div className="space-y-6">
      <PersonaToolbar
        projectId={projectId}
        personas={personas}
        versionHistory={versionHistory}
        currentVersion={currentVersion}
        isGenerating={generateMutation.isPending}
        isProjectDeleted={isProjectDeleted}
        search={search}
        onSearch={setSearch}
        onGenerate={() => generateMutation.mutate()}
      />

      {errorMessage && (
        <div
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          role="alert"
        >
          {errorMessage}
        </div>
      )}

      {!personas.length && !generateMutation.isPending && (
        <Card className="border-dashed border-border/80 bg-card/70 shadow-sm">
          <CardContent className="flex min-h-[280px] flex-col items-center justify-center p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-sm font-semibold">No customer personas yet</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Generate AI-powered customer personas from your project profile, startup analysis, and lean canvas data.
            </p>
            <GeneratePersonaButton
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
              Generating customer personas
            </p>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Gemini is crafting 3–5 detailed personas based on your startup profile, AI analysis, and lean canvas.
            </p>
          </CardContent>
        </Card>
      )}

      {personas.length > 0 && !generateMutation.isPending && (
        <>
          {filteredPersonas.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No personas match your search. Try a different term.
            </p>
          ) : (
            <PersonaGrid>
              {filteredPersonas.map((persona) => (
                <PersonaCard
                  key={persona.id}
                  persona={persona}
                  projectId={projectId}
                  disabled={isProjectDeleted}
                />
              ))}
            </PersonaGrid>
          )}

          <PersonaHistory
            projectId={projectId}
            versionHistory={versionHistory}
            currentVersion={currentVersion ?? versionHistory[0]}
            personaCount={personas.length}
          />
        </>
      )}
    </div>
  );
}

// ── Toolbar ──────────────────────────────────────────────────────────────────

export function PersonaToolbar({
  projectId,
  personas,
  versionHistory,
  currentVersion,
  isGenerating,
  isProjectDeleted,
  search,
  onSearch,
  onGenerate,
}: {
  projectId: string;
  personas: SerializedPersona[];
  versionHistory: number[];
  currentVersion: number | undefined;
  isGenerating: boolean;
  isProjectDeleted: boolean;
  search: string;
  onSearch: (v: string) => void;
  onGenerate: () => void;
}) {
  const router = useRouter();
  const latestVersion = versionHistory[0];

  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardContent className="p-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {isGenerating ? <Loader2 className="h-5 w-5 animate-spin" /> : <Users className="h-5 w-5" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold">Customer Personas</h2>
                {personas.length > 0 && (
                  <Badge variant="secondary">{personas.length} persona{personas.length !== 1 ? "s" : ""}</Badge>
                )}
                {currentVersion && (
                  <Badge variant="outline">Version {currentVersion}</Badge>
                )}
              </div>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                AI-generated customer personas backed by your startup analysis and lean canvas.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {versionHistory.length > 1 && (
              <Select
                value={String(currentVersion ?? latestVersion)}
                onValueChange={(v) =>
                  router.push(`/dashboard/projects/${projectId}?tab=personas&personaVersion=${v}`)
                }
              >
                <SelectTrigger className="h-9 w-full bg-background sm:w-[180px]" aria-label="Select persona version">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {versionHistory.map((v) => (
                    <SelectItem key={v} value={String(v)}>
                      Version {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <GeneratePersonaButton
              isGenerating={isGenerating}
              disabled={isProjectDeleted}
              onGenerate={onGenerate}
              label={personas.length > 0 ? "Regenerate" : "Generate Personas"}
            />
          </div>
        </div>

        {personas.length > 0 && (
          <div className="mt-5 relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              type="search"
              placeholder="Search by name, occupation, or location…"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              className="pl-9 bg-background"
              aria-label="Search personas"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ── Generate Button ──────────────────────────────────────────────────────────

export function GeneratePersonaButton({
  isGenerating,
  disabled,
  onGenerate,
  label = "Generate Personas",
  className,
}: {
  isGenerating: boolean;
  disabled?: boolean;
  onGenerate: () => void;
  label?: string;
  className?: string;
}) {
  return (
    <Button
      type="button"
      onClick={onGenerate}
      loading={isGenerating}
      disabled={disabled}
      className={cn("gap-2", className)}
      aria-label={label}
    >
      <Sparkles className="h-4 w-4" />
      {label}
    </Button>
  );
}

// ── Grid ─────────────────────────────────────────────────────────────────────

export function PersonaGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{children}</div>;
}

// ── Avatar ───────────────────────────────────────────────────────────────────

export function PersonaAvatar({
  seed,
  name,
  size = "md",
}: {
  seed: string;
  name: string;
  size?: "sm" | "md" | "lg";
}) {
  const colors = avatarColorFromSeed(seed);
  const initials = personaInitials(name);
  const sizeClasses = {
    sm: "h-9 w-9 text-xs",
    md: "h-12 w-12 text-sm",
    lg: "h-16 w-16 text-lg",
  }[size];

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border font-semibold",
        sizeClasses,
        colors.bg,
        colors.text,
        colors.border
      )}
      aria-label={`Avatar for ${name}`}
    >
      {initials}
    </div>
  );
}

// ── Card ─────────────────────────────────────────────────────────────────────

export function PersonaCard({
  persona,
  projectId,
  disabled,
}: {
  persona: SerializedPersona;
  projectId: string;
  disabled: boolean;
}) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const deleteMutation = useMutation({
    mutationFn: () => deletePersona(persona.id),
    onSuccess: async (result) => {
      if (!result.ok) { setActionError(result.message); return; }
      await queryClient.invalidateQueries({ queryKey: ["personas", projectId] });
      router.refresh();
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: () => duplicatePersona(persona.id),
    onSuccess: async (result) => {
      if (!result.ok) { setActionError(result.message); return; }
      await queryClient.invalidateQueries({ queryKey: ["personas", projectId] });
      router.push(`/dashboard/projects/${projectId}?tab=personas&personaVersion=${result.analysisVersion}`);
      router.refresh();
    },
  });

  if (editing) {
    return (
      <PersonaEditor
        persona={persona}
        projectId={projectId}
        onClose={() => setEditing(false)}
      />
    );
  }

  return (
    <Card className="flex flex-col border-border/70 bg-card/80 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <CardContent className="flex flex-1 flex-col p-5">
        {/* Header */}
        <div className="flex items-start gap-3">
          <PersonaAvatar seed={persona.avatarSeed} name={persona.personaName} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{persona.personaName}</p>
            <p className="truncate text-xs text-muted-foreground">{persona.occupation}</p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{persona.location}</p>
          </div>
          {persona.generatedByAI ? (
            <Badge variant="outline" className="shrink-0 text-[10px]">AI</Badge>
          ) : (
            <Badge variant="outline" className="shrink-0 text-[10px]">Edited</Badge>
          )}
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <StatPill label="Age" value={persona.ageRange} />
          <StatPill label="Income" value={persona.incomeRange} />
          <StatPill label="Education" value={persona.education} />
          <StatPill label="Gender" value={persona.gender} />
        </div>

        {/* Bio */}
        <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">{persona.bio}</p>

        {/* Quote */}
        <blockquote className="mt-3 rounded-lg border-l-2 border-primary/30 bg-primary/5 px-3 py-2">
          <p className="line-clamp-2 text-xs italic text-muted-foreground">"{persona.quote}"</p>
        </blockquote>

        {actionError && (
          <p className="mt-3 text-xs text-destructive" role="alert">{actionError}</p>
        )}

        {/* Expanded details */}
        {expanded && <PersonaDetailExpanded persona={persona} />}

        {/* Actions */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setExpanded((v) => !v)}
            className="gap-1.5"
            aria-expanded={expanded}
          >
            <BookOpen className="h-3.5 w-3.5" />
            {expanded ? "Collapse" : "View Details"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditing(true)}
            disabled={disabled}
            className="gap-1.5"
            aria-label={`Edit ${persona.personaName}`}
          >
            Edit
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => duplicateMutation.mutate()}
            disabled={duplicateMutation.isPending || disabled}
            className="gap-1.5"
            aria-label={`Duplicate ${persona.personaName}`}
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => deleteMutation.mutate()}
            disabled={deleteMutation.isPending || disabled}
            className="gap-1.5 text-destructive hover:text-destructive"
            aria-label={`Delete ${persona.personaName}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border/70 bg-background/60 px-2 py-1.5">
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 truncate text-xs font-medium">{value}</p>
    </div>
  );
}

// ── Expanded Detail ──────────────────────────────────────────────────────────

function PersonaDetailExpanded({ persona }: { persona: SerializedPersona }) {
  const sections = [
    { icon: Target, label: "Goals", value: persona.goals },
    { icon: Zap, label: "Pain Points", value: persona.painPoints },
    { icon: Sparkles, label: "Motivations", value: persona.motivations },
    { icon: Users, label: "Behaviours", value: persona.behaviours },
    { icon: BookOpen, label: "Buying Triggers", value: persona.buyingTriggers },
    { icon: CheckCircle2, label: "Objections", value: persona.objections },
    { icon: Smartphone, label: "Technology", value: persona.technologyUsage },
    { icon: Quote, label: "Preferred Content", value: persona.preferredContent },
  ];

  return (
    <div className="mt-4 space-y-3 border-t border-border/50 pt-4">
      {persona.companySize && (
        <div className="grid grid-cols-2 gap-2">
          <StatPill label="Company Size" value={persona.companySize} />
          {persona.industry && <StatPill label="Industry" value={persona.industry} />}
        </div>
      )}
      <div>
        <p className="mb-1.5 text-xs font-medium text-muted-foreground">Personality</p>
        <p className="text-xs leading-5 text-muted-foreground">{persona.personalityTraits}</p>
      </div>
      <div>
        <p className="mb-1.5 text-xs font-medium text-muted-foreground">Preferred Channels</p>
        <p className="text-xs leading-5 text-muted-foreground">{persona.preferredChannels}</p>
      </div>
      {sections.map(({ icon: Icon, label, value }) => (
        <div key={label}>
          <p className="mb-1.5 flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <Icon className="h-3 w-3" aria-hidden="true" />
            {label}
          </p>
          <ul className="space-y-1">
            {parseLines(value).map((line, i) => (
              <li key={i} className="flex gap-1.5 text-xs leading-5 text-muted-foreground">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/50" aria-hidden="true" />
                {line}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="text-[10px] text-muted-foreground">
        Generated {formatPersonaDate(persona.createdAt)}
      </p>
    </div>
  );
}

// ── Editor ───────────────────────────────────────────────────────────────────

export function PersonaEditor({
  persona,
  projectId,
  onClose,
}: {
  persona: SerializedPersona;
  projectId: string;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [values, setValues] = useState<PersonaUpdateValues>(() => toEditValues(persona));
  const [lastSaved, setLastSaved] = useState<PersonaUpdateValues>(() => toEditValues(persona));
  const [saveState, setSaveState] = useState<"idle" | "dirty" | "saving" | "saved" | "error">("idle");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isDirty = JSON.stringify(values) !== JSON.stringify(lastSaved);
  const autoSaveRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const saveMutation = useMutation({
    mutationFn: (payload: PersonaUpdateValues) => updatePersona(persona.id, payload),
    onMutate: () => setSaveState("saving"),
    onSuccess: async (result, payload) => {
      if (!result.ok) {
        setSaveState("error");
        const fe: Record<string, string> = {};
        if (result.fieldErrors) {
          Object.entries(result.fieldErrors).forEach(([k, v]) => {
            fe[k] = v[0] ?? "";
          });
        }
        setFieldErrors(fe);
        return;
      }
      setLastSaved(payload);
      setFieldErrors({});
      setSaveState("saved");
      await queryClient.invalidateQueries({ queryKey: ["personas", projectId] });
      router.refresh();
    },
    onError: () => setSaveState("error"),
  });

  const { mutate: savePersona } = saveMutation;

  // Debounced auto-save
  useEffect(() => {
    if (!isDirty) return;
    setSaveState("dirty");
    autoSaveRef.current = setTimeout(() => {
      savePersona(values);
    }, 1200);
    return () => clearTimeout(autoSaveRef.current);
  }, [values, isDirty, savePersona]);

  function set(field: keyof PersonaUpdateValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  const textFields: Array<{ field: keyof PersonaUpdateValues; label: string; long?: boolean }> = [
    { field: "personaName", label: "Name" },
    { field: "ageRange", label: "Age Range" },
    { field: "gender", label: "Gender" },
    { field: "occupation", label: "Occupation" },
    { field: "location", label: "Location" },
    { field: "education", label: "Education" },
    { field: "incomeRange", label: "Income Range" },
    { field: "companySize", label: "Company Size" },
    { field: "industry", label: "Industry" },
    { field: "bio", label: "Bio", long: true },
    { field: "goals", label: "Goals", long: true },
    { field: "painPoints", label: "Pain Points", long: true },
    { field: "motivations", label: "Motivations", long: true },
    { field: "behaviours", label: "Behaviours", long: true },
    { field: "preferredChannels", label: "Preferred Channels", long: true },
    { field: "buyingTriggers", label: "Buying Triggers", long: true },
    { field: "objections", label: "Objections", long: true },
    { field: "preferredContent", label: "Preferred Content", long: true },
    { field: "technologyUsage", label: "Technology Usage", long: true },
    { field: "personalityTraits", label: "Personality Traits", long: true },
    { field: "quote", label: "Representative Quote", long: true },
  ];

  return (
    <Card className="flex flex-col border-primary/30 bg-card/80 shadow-md">
      <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3">
        <div className="flex items-center gap-3">
          <PersonaAvatar seed={persona.avatarSeed} name={persona.personaName} size="sm" />
          <div>
            <CardTitle className="text-base">Editing: {persona.personaName}</CardTitle>
            <p className="text-xs text-muted-foreground">Changes auto-save after 1.2 s</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
          {saveState === "saving" && <Loader2 className="h-4 w-4 animate-spin" />}
          {saveState === "saved" && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
          {saveState === "dirty" && <Clock3 className="h-4 w-4 text-amber-500" />}
          <span className="hidden sm:inline">
            {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "dirty" ? "Unsaved" : saveState === "error" ? "Error" : "Ready"}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {textFields.map(({ field, label, long }) => (
            <div key={field} className={cn("space-y-1", long && "sm:col-span-2")}>
              <Label htmlFor={`persona-${persona.id}-${field}`} className="text-xs">
                {label}
              </Label>
              {long ? (
                <Textarea
                  id={`persona-${persona.id}-${field}`}
                  value={String(values[field] ?? "")}
                  onChange={(e) => set(field, e.target.value)}
                  className="min-h-[90px] resize-y bg-background/80 text-sm"
                  aria-invalid={Boolean(fieldErrors[field])}
                />
              ) : (
                <Input
                  id={`persona-${persona.id}-${field}`}
                  value={String(values[field] ?? "")}
                  onChange={(e) => set(field, e.target.value)}
                  className="bg-background/80 text-sm"
                  aria-invalid={Boolean(fieldErrors[field])}
                />
              )}
              {fieldErrors[field] && (
                <p className="text-xs text-destructive" role="alert">{fieldErrors[field]}</p>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => { setValues(lastSaved); setFieldErrors({}); setSaveState("idle"); }}
            disabled={!isDirty || saveMutation.isPending}
            className="gap-2"
          >
            <Undo2 className="h-4 w-4" />
            Undo
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => saveMutation.mutate(values)}
            disabled={!isDirty || saveMutation.isPending}
            loading={saveMutation.isPending}
            className="gap-2"
          >
            <Save className="h-4 w-4" />
            Save
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="gap-2"
          >
            Close
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ── History ──────────────────────────────────────────────────────────────────

export function PersonaHistory({
  projectId,
  versionHistory,
  currentVersion,
  personaCount,
}: {
  projectId: string;
  versionHistory: number[];
  currentVersion: number;
  personaCount: number;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<string | null>(null);

  const restoreMutation = useMutation({
    mutationFn: (version: number) => restorePersonaVersion(projectId, version),
    onSuccess: async (result) => {
      if (!result.ok) { setMessage(result.message); return; }
      await queryClient.invalidateQueries({ queryKey: ["personas", projectId] });
      router.push(`/dashboard/projects/${projectId}?tab=personas&personaVersion=${result.analysisVersion}`);
      router.refresh();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (version: number) => deletePersonaVersion(projectId, version),
    onSuccess: async (result) => {
      if (!result.ok) { setMessage(result.message); return; }
      await queryClient.invalidateQueries({ queryKey: ["personas", projectId] });
      router.push(`/dashboard/projects/${projectId}?tab=personas`);
      router.refresh();
    },
  });

  if (versionHistory.length <= 1) return null;

  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Version History</CardTitle>
        <p className="text-xs text-muted-foreground">
          Restore or delete previous persona generation sets. Active version: {currentVersion}.
        </p>
      </CardHeader>
      <CardContent className="space-y-2">
        {message && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
            {message}
          </div>
        )}
        {versionHistory.map((version) => (
          <div
            key={version}
            className={cn(
              "flex flex-col gap-3 rounded-lg border border-border/70 p-3 sm:flex-row sm:items-center sm:justify-between",
              version === currentVersion && "border-primary/40 bg-primary/5"
            )}
          >
            <div>
              <p className="text-sm font-medium">
                Version {version}
                {version === currentVersion && (
                  <Badge variant="outline" className="ml-2 text-[10px]">Current</Badge>
                )}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {version === currentVersion ? `${personaCount} persona(s) active` : "Saved generation set"}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => router.push(`/dashboard/projects/${projectId}?tab=personas&personaVersion=${version}`)}
                className="gap-2"
              >
                View
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => restoreMutation.mutate(version)}
                disabled={restoreMutation.isPending}
                className="gap-2"
                aria-label={`Restore persona version ${version}`}
              >
                <RotateCcw className="h-4 w-4" />
                Restore
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => deleteMutation.mutate(version)}
                disabled={deleteMutation.isPending || versionHistory.length <= 1}
                className="gap-2 text-destructive hover:text-destructive"
                aria-label={`Delete persona version ${version}`}
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function toEditValues(persona: SerializedPersona): PersonaUpdateValues {
  return {
    personaName: persona.personaName,
    ageRange: persona.ageRange,
    gender: persona.gender,
    occupation: persona.occupation,
    location: persona.location,
    education: persona.education,
    incomeRange: persona.incomeRange,
    companySize: persona.companySize ?? "",
    industry: persona.industry ?? "",
    bio: persona.bio,
    goals: persona.goals,
    painPoints: persona.painPoints,
    motivations: persona.motivations,
    behaviours: persona.behaviours,
    preferredChannels: persona.preferredChannels,
    buyingTriggers: persona.buyingTriggers,
    objections: persona.objections,
    preferredContent: persona.preferredContent,
    technologyUsage: persona.technologyUsage,
    personalityTraits: persona.personalityTraits,
    quote: persona.quote,
    avatarSeed: persona.avatarSeed,
  };
}
