import type { Prisma } from '@prisma/client';
import { JobRepository } from '@/repositories/job-repository';

export class ProgressTracker {
  static start(jobId: string) {
    return JobRepository.update(jobId, { status: 'RUNNING', progress: 5, startedAt: new Date(), errorMessage: null, failedAt: null });
  }

  static update(jobId: string, progress: number, metadata?: Prisma.InputJsonValue) {
    return JobRepository.update(jobId, { progress: Math.max(0, Math.min(100, Math.round(progress))), ...(metadata ? { metadata } : {}) });
  }

  static complete(jobId: string, metadata?: Prisma.InputJsonValue) {
    return JobRepository.update(jobId, { status: 'COMPLETED', progress: 100, completedAt: new Date(), errorMessage: null, ...(metadata ? { metadata } : {}) });
  }

  static fail(jobId: string, errorMessage: string) {
    return JobRepository.update(jobId, { status: 'FAILED', failedAt: new Date(), errorMessage, progress: 100 });
  }

  static cancel(userId: string, jobId: string) {
    return JobRepository.updateForUser(userId, jobId, { status: 'CANCELLED', progress: 100, completedAt: new Date() });
  }
}
