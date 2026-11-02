import type { JobStatus, Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import type { JobListQuery, JobType } from '@/lib/jobs/validation';

export class JobRepository {
  static create(userId: string, projectId: string, data: { jobType: JobType; metadata?: Prisma.InputJsonValue }) {
    return prisma.backgroundJob.create({
      data: {
        userId,
        projectId,
        jobType: data.jobType,
        metadata: data.metadata ?? {},
      },
    });
  }

  static findForUser(userId: string, jobId: string) {
    return prisma.backgroundJob.findFirst({ where: { id: jobId, userId } });
  }

  static find(jobId: string) {
    return prisma.backgroundJob.findUnique({
      where: { id: jobId },
      include: { project: true },
    });
  }

  static claimQueued(jobId: string, data: {
    progress: number;
    metadata: Prisma.InputJsonValue;
    startedAt: Date;
  }) {
    return prisma.backgroundJob.updateMany({
      where: { id: jobId, status: 'QUEUED' },
      data: {
        status: 'RUNNING',
        progress: data.progress,
        metadata: data.metadata,
        startedAt: data.startedAt,
        completedAt: null,
        failedAt: null,
        errorMessage: null,
      },
    });
  }

  static list(userId: string, query: JobListQuery) {
    return prisma.backgroundJob.findMany({
      where: {
        userId,
        ...(query.projectId ? { projectId: query.projectId } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: query.limit,
    });
  }

  static counts(userId: string) {
    return prisma.backgroundJob.groupBy({
      by: ['status'],
      where: { userId },
      _count: { _all: true },
    });
  }

  static update(jobId: string, data: {
    status?: JobStatus;
    progress?: number;
    errorMessage?: string | null;
    metadata?: Prisma.InputJsonValue;
    startedAt?: Date | null;
    completedAt?: Date | null;
    failedAt?: Date | null;
  }) {
    return prisma.backgroundJob.update({ where: { id: jobId }, data });
  }

  static updateForUser(userId: string, jobId: string, data: {
    status?: JobStatus;
    progress?: number;
    errorMessage?: string | null;
    metadata?: Prisma.InputJsonValue;
    startedAt?: Date | null;
    completedAt?: Date | null;
    failedAt?: Date | null;
  }) {
    return prisma.backgroundJob.updateMany({ where: { id: jobId, userId }, data });
  }

  static nextQueued() {
    return prisma.backgroundJob.findFirst({
      where: { status: 'QUEUED' },
      orderBy: { createdAt: 'asc' },
    });
  }
}
