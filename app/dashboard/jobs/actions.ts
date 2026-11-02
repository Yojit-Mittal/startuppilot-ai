'use server';

import { revalidatePath } from 'next/cache';
import type { Prisma } from '@prisma/client';
import { requireAuth } from '@/lib/auth/session';
import { createJobSchema, jobListQuerySchema, updateJobSchema } from '@/lib/jobs/validation';
import { serializeJob } from '@/lib/jobs/utils';
import { projectIdSchema } from '@/lib/projects/validation';
import { JobRepository } from '@/repositories/job-repository';
import { ProjectRepository } from '@/repositories/project-repository';
import { JobQueueService, ProgressTracker } from '@/services/jobs';

async function verifyProject(userId: string, projectId: string) {
  const id = projectIdSchema.safeParse(projectId);
  if (!id.success) throw new Error('Invalid project id');
  const project = await ProjectRepository.findByIdForUser(userId, id.data, 'WRITE');
  if (!project) throw new Error('Project not found or access denied');
  if (project.deletedAt) throw new Error('Restore this project before creating a background job');
  return project;
}

export async function createJob(input: unknown) {
  try {
    const user = await requireAuth('/dashboard/jobs');
    const request = createJobSchema.parse(input);
    const project = await verifyProject(user.id, request.projectId);
    const job = await JobQueueService.create(user.id, project.id, request.jobType, request.metadata as Prisma.InputJsonValue | undefined);
    revalidatePath('/dashboard/jobs');
    revalidatePath(`/dashboard/projects/${project.id}`);
    return { success: true as const, data: serializeJob(job) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to create job' };
  }
}

export async function updateJob(input: unknown) {
  try {
    const user = await requireAuth('/dashboard/jobs');
    const request = updateJobSchema.parse(input);
    await JobRepository.updateForUser(user.id, request.jobId, {
      status: request.status,
      progress: request.progress,
      errorMessage: request.errorMessage,
      metadata: request.metadata as Prisma.InputJsonValue | undefined,
    });
    revalidatePath('/dashboard/jobs');
    return { success: true as const };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to update job' };
  }
}

export async function cancelJob(jobId: string) {
  try {
    const user = await requireAuth('/dashboard/jobs');
    await ProgressTracker.cancel(user.id, jobId);
    revalidatePath('/dashboard/jobs');
    return { success: true as const };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to cancel job' };
  }
}

export async function retryJob(jobId: string) {
  try {
    const user = await requireAuth('/dashboard/jobs');
    const job = await JobQueueService.retry(user.id, jobId);
    revalidatePath('/dashboard/jobs');
    return { success: true as const, data: serializeJob(job) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to retry job' };
  }
}

export async function getJobs(input?: unknown) {
  const user = await requireAuth('/dashboard/jobs');
  const query = jobListQuerySchema.parse(input ?? {});
  const [jobs, counts] = await Promise.all([
    JobRepository.list(user.id, query),
    JobRepository.counts(user.id),
  ]);
  return {
    jobs: jobs.map(serializeJob),
    counts: counts.reduce<Record<string, number>>((acc, item) => {
      acc[item.status] = item._count._all;
      return acc;
    }, {}),
  };
}

