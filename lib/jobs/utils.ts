import type { BackgroundJob } from "@prisma/client";

export function serializeJob(job: BackgroundJob) {
  return {
    ...job,
    startedAt: job.startedAt?.toISOString() ?? null,
    completedAt: job.completedAt?.toISOString() ?? null,
    failedAt: job.failedAt?.toISOString() ?? null,
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString(),
  };
}

export function estimatedSecondsRemaining(
  job: Pick<BackgroundJob, "status" | "progress" | "startedAt">
) {
  if (job.status !== "RUNNING" || !job.startedAt || job.progress <= 0 || job.progress >= 100)
    return null;
  const elapsedSeconds = Math.max(1, Math.round((Date.now() - job.startedAt.getTime()) / 1000));
  const totalEstimate = elapsedSeconds / (job.progress / 100);
  return Math.max(1, Math.round(totalEstimate - elapsedSeconds));
}

export function jobLabel(jobType: string) {
  return jobType.replace(/([a-z])([A-Z])/g, "$1 $2");
}

const jobDateTimeFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
  timeZone: "UTC",
  timeZoneName: "short",
});

/** Uses an explicit locale and timezone so server and browser renders match. */
export function formatJobDateTime(value: string) {
  return jobDateTimeFormat.format(new Date(value));
}
