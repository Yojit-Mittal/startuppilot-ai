import type { Prisma } from '@prisma/client';
import type { JobType } from '@/lib/jobs/validation';
import { JobRepository } from '@/repositories/job-repository';
import { NotificationService } from '@/services/notifications';
import { LoggingService } from '@/services/system';
import { WorkerService } from './worker-service';

const LOCAL_RETRY_DELAY_MS = 1_000;

export class JobQueueService {
  static async create(userId: string, projectId: string, jobType: JobType, metadata?: Prisma.InputJsonValue) {
    const job = await JobRepository.create(userId, projectId, { jobType, metadata });
    await NotificationService.info(userId, 'Job queued', `${jobLabel(jobType)} has been added to the background queue.`, `/dashboard/jobs`, { jobId: job.id, projectId, jobType });
    try {
      await this.dispatch(job.id);
    } catch (error) {
      await JobRepository.update(job.id, {
        status: 'FAILED',
        progress: 100,
        failedAt: new Date(),
        errorMessage: 'Background job dispatch is not configured correctly. Please retry after the worker is configured.',
      });
      LoggingService.error('error', 'Background job dispatch failed', {
        jobId: job.id,
        jobType,
        error: error instanceof Error ? error.message : 'Unknown dispatch error',
      });
      throw new Error('Background job was created but could not be dispatched. Check the worker configuration and retry.');
    }
    return job;
  }

  static async retry(userId: string, jobId: string) {
    const job = await JobRepository.findForUser(userId, jobId);
    if (!job) throw new Error('Job not found');
    if (!['FAILED', 'CANCELLED'].includes(job.status)) throw new Error('Only failed or cancelled jobs can be retried');
    const updated = await JobRepository.update(job.id, {
      status: 'QUEUED',
      progress: 0,
      errorMessage: null,
      startedAt: null,
      completedAt: null,
      failedAt: null,
    });
    await this.dispatch(updated.id);
    return updated;
  }

  static async dispatch(jobId: string) {
    const endpoint = process.env.JOB_WORKER_URL;
    const secret = process.env.JOB_WORKER_SECRET;
    const qstashToken = process.env.QSTASH_TOKEN;
    const qstashUrl = process.env.QSTASH_PUBLISH_URL;

    if (qstashToken && qstashUrl) {
      if (!secret) {
        throw new Error('JOB_WORKER_SECRET is required when dispatching jobs through QStash.');
      }

      const response = await fetch(qstashUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${qstashToken}`,
          'Content-Type': 'application/json',
          'Upstash-Forward-Authorization': `Bearer ${secret}`,
        },
        body: JSON.stringify({ jobId }),
      });
      if (!response.ok) throw new Error(`QStash dispatch failed with HTTP ${response.status}.`);
      return;
    }

    if (endpoint && secret) {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId }),
      });
      if (!response.ok) throw new Error(`Worker dispatch failed with HTTP ${response.status}.`);
      return;
    }

    if (isProductionRuntime()) {
      throw new Error('Production background jobs require QSTASH_TOKEN/QSTASH_PUBLISH_URL or JOB_WORKER_URL/JOB_WORKER_SECRET.');
    }

    void this.runLocalWorker(jobId);
  }

  /**
   * QStash redelivers a retryable job after the processing endpoint responds
   * with a 503. In development there is no external dispatcher, so mirror that
   * behavior instead of leaving the job queued after its first failed attempt.
   */
  private static async runLocalWorker(jobId: string): Promise<void> {
    try {
      const result = await WorkerService.processJob(jobId);
      if (result.status !== 'retry') return;

      await new Promise<void>((resolve) => setTimeout(resolve, LOCAL_RETRY_DELAY_MS));
      await this.runLocalWorker(jobId);
    } catch (error) {
      LoggingService.error('error', 'Local background job worker failed unexpectedly', {
        jobId,
        error: error instanceof Error ? error.message : 'Unknown worker error',
      });
    }
  }
}

function jobLabel(jobType: string) {
  return jobType.replace(/([a-z])([A-Z])/g, '$1 $2');
}

function isProductionRuntime() {
  return process.env.NODE_ENV === 'production' || process.env.NEXT_PUBLIC_DEPLOYMENT_ENV === 'production' || process.env.VERCEL === '1';
}
