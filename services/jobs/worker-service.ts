import type { Prisma, Project } from '@prisma/client';
import { AiServiceError, AnalysisService, toFriendlyAiError } from '@/services/ai';
import { AnalyticsService } from '@/services/analytics';
import { CompetitorService } from '@/services/competitors';
import { HealthCalculator } from '@/services/health';
import { LeanCanvasService } from '@/services/leanCanvas';
import { MarketOpportunityService } from '@/services/marketOpportunity';
import { NotificationService } from '@/services/notifications';
import { PersonaService } from '@/services/personas';
import {
  ReportBuilderService,
  ReportDocumentBuilder,
} from '@/services/reporting';
import { RoadmapService } from '@/services/roadmap/roadmap-service';
import { StrategyService } from '@/services/strategy';
import { reportRequestSchema } from '@/lib/reporting/validation';
import { ActivityRepository } from '@/repositories/activity-repository';
import { JobRepository } from '@/repositories/job-repository';
import { LoggingService, PerformanceService } from '@/services/system';
import { ReportRepository } from '@/repositories/report-repository';
import { AccessControlService } from '@/services/workspace/access-control-service';
import { ProgressTracker } from './progress-tracker';
import { AutomationService } from './automation-service';

const MAX_JOB_ATTEMPTS = 3;

export type JobProcessResult =
  | { status: 'not_found'; processed: false }
  | { status: 'duplicate'; processed: false; jobStatus: string }
  | { status: 'completed'; processed: true }
  | { status: 'failed'; processed: true; retryable: false; attempts: number; maxAttempts: number }
  | { status: 'retry'; processed: false; retryable: true; attempts: number; maxAttempts: number };

export class WorkerService {
  static async processJob(jobId: string): Promise<JobProcessResult> {
    return PerformanceService.measure('background_job', async () => {
      const job = await JobRepository.find(jobId);
      if (!job) return { status: 'not_found', processed: false };
      if (job.status !== 'QUEUED') return { status: 'duplicate', processed: false, jobStatus: job.status };

      const hasAccess = await AccessControlService.hasProjectPermission(job.userId, job.projectId, 'WRITE');
      if (!hasAccess) {
        await ProgressTracker.fail(job.id, 'The job owner no longer has permission to update this project.');
        LoggingService.warn('security', 'Rejected background job without project access', { jobId: job.id, projectId: job.projectId, userId: job.userId });
        return { status: 'failed', processed: true, retryable: false, attempts: getAttempt(job.metadata), maxAttempts: MAX_JOB_ATTEMPTS };
      }

      const attempt = getAttempt(job.metadata) + 1;
      const startedAt = new Date();
      const metadata = withWorkerMetadata(job.metadata, {
        attempts: attempt,
        maxAttempts: MAX_JOB_ATTEMPTS,
        lastStartedAt: startedAt.toISOString(),
      });
      const claim = await JobRepository.claimQueued(job.id, { progress: 5, startedAt, metadata });
      if (claim.count !== 1) {
        const current = await JobRepository.find(jobId);
        return { status: 'duplicate', processed: false, jobStatus: current?.status ?? 'UNKNOWN' };
      }

      const claimedJob = await JobRepository.find(jobId);
      if (!claimedJob) return { status: 'not_found', processed: false };

      const actionUrl = `/dashboard/projects/${job.projectId}`;
      try {
        await this.execute(claimedJob);
        await ProgressTracker.complete(job.id, withWorkerMetadata(claimedJob.metadata, {
          attempts: attempt,
          maxAttempts: MAX_JOB_ATTEMPTS,
          lastCompletedAt: new Date().toISOString(),
        }));
        await ActivityRepository.create({ userId: job.userId, projectId: job.projectId, eventType: activityEvent(job.jobType), message: completionMessage(job.jobType), metadata: { jobId: job.id } });
        await NotificationService.success(job.userId, completionTitle(job.jobType), completionMessage(job.jobType), actionUrl, { jobId: job.id, projectId: job.projectId });
        LoggingService.info('audit', 'Background job completed', { jobId: job.id, jobType: job.jobType, projectId: job.projectId, attempt });
        return { status: 'completed', processed: true };
      } catch (error) {
        const message = toFriendlyAiError(error);
        const retryable = isRetryableJobError(error);
        const nextMetadata = withWorkerMetadata(claimedJob.metadata, {
          attempts: attempt,
          maxAttempts: MAX_JOB_ATTEMPTS,
          lastError: message,
          lastFailedAt: new Date().toISOString(),
          retryable,
        });

        if (retryable && attempt < MAX_JOB_ATTEMPTS) {
          await JobRepository.update(job.id, {
            status: 'QUEUED',
            progress: 0,
            startedAt: null,
            failedAt: null,
            completedAt: null,
            // Keep the last error in worker metadata while the job is still
            // retrying. A queued job should not appear as a terminal failure.
            errorMessage: null,
            metadata: nextMetadata,
          });
          LoggingService.warn('error', 'Background job queued for retry', { jobId: job.id, jobType: job.jobType, attempt, maxAttempts: MAX_JOB_ATTEMPTS, error: message });
          return { status: 'retry', processed: false, retryable: true, attempts: attempt, maxAttempts: MAX_JOB_ATTEMPTS };
        }

        await ProgressTracker.fail(job.id, message);
        await JobRepository.update(job.id, { metadata: nextMetadata });
        await NotificationService.error(job.userId, failureTitle(job.jobType), message, actionUrl, { jobId: job.id, projectId: job.projectId });
        LoggingService.error('error', 'Background job failed', { jobId: job.id, jobType: job.jobType, attempt, error: message });
        return { status: 'failed', processed: true, retryable: false, attempts: attempt, maxAttempts: MAX_JOB_ATTEMPTS };
      }
    });
  }

  static async processNextQueued() {
    const job = await JobRepository.nextQueued();
    if (!job) return null;
    return this.processJob(job.id);
  }

  private static async execute(job: NonNullable<Awaited<ReturnType<typeof JobRepository.find>>>) {
    const project = job.project as Project;
    const metadata = metadataObject(job.metadata);

    if (job.status === 'CANCELLED') return;
    await ProgressTracker.update(job.id, 20);

    switch (job.jobType) {
      case 'GenerateStartupAnalysis':
        await AnalysisService.generate(project);
        break;
      case 'GenerateLeanCanvas':
        await LeanCanvasService.generate(project);
        break;
      case 'GeneratePersonas':
        await PersonaService.generate(project);
        break;
      case 'GenerateCompetitorAnalysis':
        await CompetitorService.generateAnalysis(project);
        break;
      case 'GenerateStrategy':
        await StrategyService.generateAnalysis(project);
        break;
      case 'GenerateMarketOpportunity':
        await MarketOpportunityService.generateAnalysis(project);
        break;
      case 'GenerateRoadmap':
        await RoadmapService.generateRoadmap(project);
        break;
      case 'GenerateReport': {
        const request = reportRequestSchema.parse(metadata.reportRequest);
        const data = await ReportBuilderService.collect(job.projectId);
        const snapshot = ReportDocumentBuilder.build(data, request);
        await ReportRepository.create(job.projectId, {
          title: request.title,
          reportType: request.reportType,
          description: request.description || `Sections: ${request.sections.join(', ')}`,
          fileFormat: request.fileFormat,
          status: 'Ready',
          snapshot,
        });
        break;
      }
      case 'AnalyticsSnapshot':
        await AnalyticsService.createSnapshot(job.projectId, { eventType: 'Analytics', eventName: 'Analytics Refreshed', metadata: { jobId: job.id } });
        break;
      case 'HealthScoreRefresh':
        await HealthCalculator.refreshProjectHealth(job.projectId);
        break;
      default:
        throw new Error(`Unsupported job type: ${job.jobType}`);
    }

    await ProgressTracker.update(job.id, 80);
    await AutomationService.refreshProjectSignals(job.projectId, job.userId, completionTitle(job.jobType));
  }
}

function metadataObject(value: Prisma.JsonValue): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function getAttempt(value: Prisma.JsonValue) {
  const metadata = metadataObject(value);
  const worker = metadata.worker;
  if (!worker || typeof worker !== 'object' || Array.isArray(worker)) return 0;
  const attempts = (worker as Record<string, unknown>).attempts;
  return typeof attempts === 'number' && Number.isInteger(attempts) && attempts > 0 ? attempts : 0;
}

function withWorkerMetadata(value: Prisma.JsonValue, workerPatch: Record<string, unknown>): Prisma.InputJsonValue {
  const metadata = metadataObject(value);
  const existingWorker = metadata.worker && typeof metadata.worker === 'object' && !Array.isArray(metadata.worker)
    ? metadata.worker as Record<string, unknown>
    : {};

  return {
    ...metadata,
    worker: {
      ...existingWorker,
      ...workerPatch,
    },
  } as Prisma.InputJsonObject;
}

function isRetryableJobError(error: unknown) {
  if (!(error instanceof AiServiceError)) return false;
  return [
    'timeout',
    'rate_limited',
    'free_capacity_exhausted',
    'project_quota_exhausted',
    'network_error',
    'empty_response',
    'invalid_json',
    'invalid_response',
    'gemini_unavailable',
  ].includes(error.code);
}

function completionTitle(jobType: string) {
  const labels: Record<string, string> = {
    GenerateStartupAnalysis: 'Analysis completed',
    GenerateLeanCanvas: 'Lean Canvas generated',
    GeneratePersonas: 'Personas generated',
    GenerateCompetitorAnalysis: 'Competitor analysis completed',
    GenerateStrategy: 'Strategy generated',
    GenerateMarketOpportunity: 'Investor readiness updated',
    GenerateRoadmap: 'Roadmap generated',
    GenerateReport: 'Report ready',
    AnalyticsSnapshot: 'Analytics refreshed',
    HealthScoreRefresh: 'Health dashboard updated',
  };
  return labels[jobType] ?? 'Background job completed';
}

function completionMessage(jobType: string) {
  return `${completionTitle(jobType)} successfully. Your project workspace has been refreshed.`;
}

function failureTitle(jobType: string) {
  return `${completionTitle(jobType).replace('completed', 'failed').replace('generated', 'failed').replace('ready', 'failed')}`;
}

function activityEvent(jobType: string) {
  const events: Record<string, string> = {
    GenerateStartupAnalysis: 'Analysis Generated',
    GenerateLeanCanvas: 'Analysis Generated',
    GeneratePersonas: 'Analysis Generated',
    GenerateCompetitorAnalysis: 'Analysis Generated',
    GenerateStrategy: 'Analysis Generated',
    GenerateMarketOpportunity: 'Analysis Generated',
    GenerateRoadmap: 'Analysis Generated',
    GenerateReport: 'Report Generated',
    AnalyticsSnapshot: 'Analytics Refreshed',
    HealthScoreRefresh: 'Health Dashboard Updated',
  };
  return events[jobType] ?? 'Background Job Completed';
}
