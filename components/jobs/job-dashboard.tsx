"use client";

import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Play,
  RotateCcw,
  XCircle,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cancelJob, getJobs, retryJob } from "@/app/dashboard/jobs/actions";
import { formatJobDateTime, jobLabel } from "@/lib/jobs/utils";

type JobsData = Awaited<ReturnType<typeof getJobs>>;
type JobItem = JobsData["jobs"][number];

export function JobDashboard({ initialData }: { initialData: JobsData }) {
  const query = useQuery({
    queryKey: ["background-jobs"],
    queryFn: () => getJobs(),
    initialData,
    refetchInterval: 5000,
  });

  const jobs = query.data.jobs;
  const activeJobs = jobs.filter((job) => job.status === "QUEUED" || job.status === "RUNNING");

  return (
    <div className="space-y-6">
      <QueueStatus jobs={jobs} counts={query.data.counts} />
      <div aria-live="polite" className="sr-only">
        {activeJobs.length} active background jobs
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {jobs.length ? (
            jobs.map((job) => <JobCard key={job.id} job={job} onChanged={() => query.refetch()} />)
          ) : (
            <Card className="border-dashed border-border/80 bg-card/70 shadow-sm">
              <CardContent className="flex min-h-48 flex-col items-center justify-center text-center">
                <Clock3 className="h-8 w-8 text-muted-foreground" />
                <p className="mt-3 text-sm font-medium">No background jobs yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Generated analyses, reports, health refreshes, and analytics snapshots will appear
                  here.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
        <aside className="space-y-4">
          <AutomationPanel activeCount={activeJobs.length} />
          <ActivityFeed jobs={jobs.slice(0, 8)} />
        </aside>
      </div>
    </div>
  );
}

export function QueueStatus({ jobs, counts }: { jobs: JobItem[]; counts: Record<string, number> }) {
  const queued = counts.QUEUED ?? 0;
  const running = counts.RUNNING ?? 0;
  const completed = counts.COMPLETED ?? 0;
  const failed = counts.FAILED ?? 0;
  return (
    <div className="grid gap-4 md:grid-cols-4">
      <StatusCard
        label="Queued"
        value={queued}
        icon={Clock3}
        tone="text-amber-600 bg-amber-500/10"
      />
      <StatusCard label="Running" value={running} icon={Play} tone="text-primary bg-primary/10" />
      <StatusCard
        label="Completed"
        value={completed}
        icon={CheckCircle2}
        tone="text-emerald-600 bg-emerald-500/10"
      />
      <StatusCard
        label="Failed"
        value={failed}
        icon={AlertTriangle}
        tone="text-destructive bg-destructive/10"
      />
      <span className="sr-only">{jobs.length} total jobs loaded</span>
    </div>
  );
}

function StatusCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
}) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardContent className="flex items-center justify-between p-4">
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-semibold">{value}</p>
        </div>
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${tone}`}>
          <Icon className="h-5 w-5" />
        </span>
      </CardContent>
    </Card>
  );
}

export function JobCard({ job, onChanged }: { job: JobItem; onChanged: () => void }) {
  const cancel = useMutation({ mutationFn: () => cancelJob(job.id), onSuccess: onChanged });
  const retry = useMutation({ mutationFn: () => retryJob(job.id), onSuccess: onChanged });
  const canCancel = job.status === "QUEUED" || job.status === "RUNNING";
  const canRetry = job.status === "FAILED" || job.status === "CANCELLED";

  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardContent className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold">{jobLabel(job.jobType)}</h2>
              <Badge variant={badgeVariant(job.status)}>{job.status}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Created {formatJobDateTime(job.createdAt)}
            </p>
            {job.errorMessage && (
              <p className="mt-2 text-sm text-destructive">{job.errorMessage}</p>
            )}
            <div className="mt-3">
              <Link
                href={`/dashboard/projects/${job.projectId}`}
                className="text-sm font-medium text-primary hover:underline"
              >
                Open project
              </Link>
            </div>
          </div>
          <div className="flex gap-2">
            {canCancel && (
              <Button
                size="sm"
                variant="outline"
                disabled={cancel.isPending}
                onClick={() => cancel.mutate()}
                className="gap-2"
              >
                <XCircle className="h-4 w-4" />
                Cancel
              </Button>
            )}
            {canRetry && (
              <Button
                size="sm"
                variant="outline"
                disabled={retry.isPending}
                onClick={() => retry.mutate()}
                className="gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Retry
              </Button>
            )}
          </div>
        </div>
        <JobProgress job={job} />
      </CardContent>
    </Card>
  );
}

export function JobProgress({ job }: { job: JobItem }) {
  const remaining = estimateRemaining(job);
  return (
    <div className="mt-4 space-y-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{job.progress}% complete</span>
        <span>{remaining ? `~${remaining}s remaining` : statusText(job.status)}</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={job.progress}
      >
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${job.progress}%` }}
        />
      </div>
    </div>
  );
}

export function AutomationPanel({ activeCount }: { activeCount: number }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Zap className="h-4 w-4 text-primary" />
          Automation Engine
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-foreground">
        <p>
          Relevant project changes trigger health recalculation, analytics snapshots, project
          completeness updates, investor score refreshes, and report metadata refreshes.
        </p>
        <p className="font-medium text-foreground">
          {activeCount} active jobs are being monitored.
        </p>
      </CardContent>
    </Card>
  );
}

export function ActivityFeed({ jobs }: { jobs: JobItem[] }) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="h-4 w-4 text-primary" />
          Activity Feed
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {jobs.map((job) => (
          <div key={job.id} className="rounded-lg border border-border/70 p-3">
            <p className="text-sm font-medium">{jobLabel(job.jobType)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {job.status} · {formatJobDateTime(job.updatedAt)}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function badgeVariant(status: string) {
  if (status === "COMPLETED") return "success" as const;
  if (status === "FAILED") return "destructive" as const;
  return "outline" as const;
}

function statusText(status: string) {
  if (status === "QUEUED") return "Waiting for worker";
  if (status === "COMPLETED") return "Completed";
  if (status === "FAILED") return "Failed";
  if (status === "CANCELLED") return "Cancelled";
  return "Running";
}

function estimateRemaining(job: JobItem) {
  if (job.status !== "RUNNING" || !job.startedAt || job.progress <= 0 || job.progress >= 100)
    return null;
  const elapsed = Math.max(1, Math.round((Date.now() - new Date(job.startedAt).getTime()) / 1000));
  return Math.max(1, Math.round(elapsed / (job.progress / 100) - elapsed));
}
