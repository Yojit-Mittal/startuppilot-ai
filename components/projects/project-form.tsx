"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Globe2, Rocket, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createProject, updateProject } from "@/app/dashboard/projects/actions";
import { INDUSTRIES, INDUSTRY_LABELS, STARTUP_STAGES } from "@/lib/projects/constants";
import { projectFormSchema, type ProjectFormValues } from "@/lib/projects/validation";
import { cn } from "@/lib/utils";

type ProjectFormProps = {
  mode: "create" | "edit";
  projectId?: string;
  initialValues?: ProjectFormValues;
};

const defaultValues: ProjectFormValues = {
  startupName: "",
  tagline: "",
  description: "",
  industry: "AI",
  country: "",
  startupStage: "Idea",
  website: undefined,
};

const steps = [
  { title: "Foundation", icon: Sparkles, fields: ["startupName", "tagline", "description"] as const },
  { title: "Market", icon: Globe2, fields: ["industry", "country", "startupStage", "website"] as const },
  { title: "Review", icon: CheckCircle2, fields: [] as const },
];

export function ProjectForm({ mode, projectId, initialValues }: ProjectFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const isCreate = mode === "create";

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: initialValues ?? defaultValues,
    mode: "onBlur",
  });

  const values = form.watch();

  async function goNext() {
    const fields = steps[step].fields;
    const isValid = fields.length ? await form.trigger(fields) : true;
    if (isValid) setStep((current) => Math.min(current + 1, steps.length - 1));
  }

  function onSubmit(data: ProjectFormValues) {
    setFormMessage(null);
    startTransition(async () => {
      const result = isCreate ? await createProject(data) : await updateProject(projectId ?? "", data);

      if (!result.ok) {
        setFormMessage(result.message);
        Object.entries(result.fieldErrors ?? {}).forEach(([field, messages]) => {
          form.setError(field as keyof ProjectFormValues, {
            message: messages?.[0] ?? "Invalid value",
          });
        });
        return;
      }

      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      router.push(result.projectId ? `/dashboard/projects/${result.projectId}` : "/dashboard/projects");
      router.refresh();
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      {isCreate && (
        <div className="grid gap-3 sm:grid-cols-3" aria-label="Project creation steps">
          {steps.map((item, index) => {
            const Icon = item.icon;
            const active = step === index;
            const complete = step > index;

            return (
              <button
                key={item.title}
                type="button"
                onClick={() => setStep(index)}
                className={cn(
                  "flex items-center gap-3 rounded-lg border border-border/70 bg-card/80 p-3 text-left text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active && "border-primary/40 bg-primary/5 text-primary",
                  complete && "text-foreground"
                )}
                aria-current={active ? "step" : undefined}
              >
                <span className={cn("flex h-8 w-8 items-center justify-center rounded-md bg-muted text-muted-foreground", active && "bg-primary/10 text-primary")}>
                  <Icon className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-xs text-muted-foreground">Step {index + 1}</span>
                  <span className="font-medium">{item.title}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      <Card className="border-border/70 bg-card/80 shadow-sm">
        <CardContent className="p-5 sm:p-6">
          <motion.div key={isCreate ? step : "edit"} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>
            {(!isCreate || step === 0) && (
              <div className="grid gap-5">
                <ProjectField label="Startup name" error={form.formState.errors.startupName?.message}>
                  <Input {...form.register("startupName")} placeholder="Atlas AI" maxLength={120} aria-invalid={!!form.formState.errors.startupName} />
                </ProjectField>
                <ProjectField label="Tagline" error={form.formState.errors.tagline?.message}>
                  <Input {...form.register("tagline")} placeholder="AI operating system for founder workflows" maxLength={160} aria-invalid={!!form.formState.errors.tagline} />
                </ProjectField>
                <ProjectField label="Description" error={form.formState.errors.description?.message}>
                  <Textarea
                    {...form.register("description")}
                    placeholder="Describe the problem, audience, and early product direction."
                    className="min-h-36 resize-y"
                    maxLength={2000}
                    aria-invalid={!!form.formState.errors.description}
                  />
                </ProjectField>
              </div>
            )}

            {(!isCreate || step === 1) && (
              <div className="grid gap-5 sm:grid-cols-2">
                <ProjectField label="Industry" error={form.formState.errors.industry?.message}>
                  <Controller
                    control={form.control}
                    name="industry"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger aria-invalid={!!form.formState.errors.industry}>
                          <SelectValue placeholder="Choose industry" />
                        </SelectTrigger>
                        <SelectContent>
                          {INDUSTRIES.map((industry) => (
                            <SelectItem key={industry} value={industry}>
                              {INDUSTRY_LABELS[industry]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </ProjectField>
                <ProjectField label="Country" error={form.formState.errors.country?.message}>
                  <Input {...form.register("country")} placeholder="United States" maxLength={80} aria-invalid={!!form.formState.errors.country} />
                </ProjectField>
                <ProjectField label="Startup stage" error={form.formState.errors.startupStage?.message}>
                  <Controller
                    control={form.control}
                    name="startupStage"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger aria-invalid={!!form.formState.errors.startupStage}>
                          <SelectValue placeholder="Choose stage" />
                        </SelectTrigger>
                        <SelectContent>
                          {STARTUP_STAGES.map((stage) => (
                            <SelectItem key={stage} value={stage}>
                              {stage}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </ProjectField>
                <ProjectField label="Website" hint="Optional" error={form.formState.errors.website?.message}>
                  <Input {...form.register("website")} placeholder="https://example.com" aria-invalid={!!form.formState.errors.website} />
                </ProjectField>
              </div>
            )}

            {isCreate && step === 2 && (
              <div className="space-y-5">
                <div className="flex items-start gap-3 rounded-lg border border-border/70 bg-muted/20 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Rocket className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-semibold">{values.startupName || "Untitled startup"}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{values.tagline || "No tagline provided"}</p>
                  </div>
                </div>
                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <ReviewItem label="Industry" value={values.industry} />
                  <ReviewItem label="Country" value={values.country} />
                  <ReviewItem label="Stage" value={values.startupStage} />
                  <ReviewItem label="Website" value={values.website || "Not added"} />
                </div>
                <div className="rounded-lg border border-border/70 p-4">
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Description</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{values.description}</p>
                </div>
              </div>
            )}
          </motion.div>
        </CardContent>
      </Card>

      {formMessage && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          {formMessage}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Button type="button" variant="outline" onClick={() => (isCreate && step > 0 ? setStep(step - 1) : router.back())} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          {isCreate && step > 0 ? "Back" : "Cancel"}
        </Button>
        {isCreate && step < steps.length - 1 ? (
          <Button type="button" onClick={goNext} className="gap-2">
            Continue
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button type="submit" loading={isPending} className="gap-2">
            {isCreate ? "Create project" : "Save changes"}
          </Button>
        )}
      </div>
    </form>
  );
}

function ProjectField({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Label>{label}</Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function ReviewItem({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-lg border border-border/70 bg-background/60 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium">{value || "Not provided"}</p>
    </div>
  );
}
