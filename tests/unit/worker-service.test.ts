import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  MockAiServiceError: class MockAiServiceError extends Error {
    constructor(message: string, public readonly code: string) {
      super(message);
      this.name = 'AiServiceError';
    }
  },
  find: vi.fn(),
  claimQueued: vi.fn(),
  update: vi.fn(),
  hasProjectPermission: vi.fn(),
  fail: vi.fn(),
  updateProgress: vi.fn(),
  complete: vi.fn(),
  generateAnalysis: vi.fn(),
  measure: vi.fn((_name: string, operation: () => unknown) => operation()),
  logWarn: vi.fn(),
  logError: vi.fn(),
  logInfo: vi.fn(),
  notifySuccess: vi.fn(),
  notifyError: vi.fn(),
  activityCreate: vi.fn(),
  refreshSignals: vi.fn(),
}));

vi.mock('@/repositories/job-repository', () => ({
  JobRepository: {
    find: mocks.find,
    claimQueued: mocks.claimQueued,
    update: mocks.update,
    nextQueued: vi.fn(),
  },
}));

vi.mock('@/services/workspace/access-control-service', () => ({
  AccessControlService: {
    hasProjectPermission: mocks.hasProjectPermission,
  },
}));

vi.mock('@/services/jobs/progress-tracker', () => ({
  ProgressTracker: {
    fail: mocks.fail,
    update: mocks.updateProgress,
    complete: mocks.complete,
  },
}));

vi.mock('@/services/ai', () => ({
  AiServiceError: mocks.MockAiServiceError,
  AnalysisService: {
    generate: mocks.generateAnalysis,
  },
  toFriendlyAiError: (error: unknown) => error instanceof Error ? error.message : 'AI analysis failed. Please retry.',
}));

vi.mock('@/services/system', () => ({
  PerformanceService: {
    measure: mocks.measure,
  },
  LoggingService: {
    warn: mocks.logWarn,
    error: mocks.logError,
    info: mocks.logInfo,
  },
}));

vi.mock('@/services/notifications', () => ({
  NotificationService: {
    success: mocks.notifySuccess,
    error: mocks.notifyError,
  },
}));

vi.mock('@/repositories/activity-repository', () => ({
  ActivityRepository: {
    create: mocks.activityCreate,
  },
}));

vi.mock('@/services/jobs/automation-service', () => ({
  AutomationService: {
    refreshProjectSignals: mocks.refreshSignals,
  },
}));

vi.mock('@/services/analytics', () => ({ AnalyticsService: { createSnapshot: vi.fn() } }));
vi.mock('@/services/competitors', () => ({ CompetitorService: { generateAnalysis: vi.fn() } }));
vi.mock('@/services/health', () => ({ HealthCalculator: { refreshProjectHealth: vi.fn() } }));
vi.mock('@/services/leanCanvas', () => ({ LeanCanvasService: { generate: vi.fn() } }));
vi.mock('@/services/marketOpportunity', () => ({ MarketOpportunityService: { generateAnalysis: vi.fn() } }));
vi.mock('@/services/personas', () => ({ PersonaService: { generate: vi.fn() } }));
vi.mock('@/services/reporting', () => ({
  ReportBuilderService: { collect: vi.fn() },
  ReportDocumentBuilder: { build: vi.fn() },
}));
vi.mock('@/repositories/report-repository', () => ({ ReportRepository: { create: vi.fn() } }));
vi.mock('@/services/roadmap/roadmap-service', () => ({ RoadmapService: { generateRoadmap: vi.fn() } }));
vi.mock('@/services/strategy', () => ({ StrategyService: { generateAnalysis: vi.fn() } }));

import { WorkerService } from '@/services/jobs/worker-service';

describe('WorkerService', () => {
  beforeEach(() => {
    Object.values(mocks).forEach((mock) => {
      if ('mockReset' in mock) mock.mockReset();
    });
    mocks.measure.mockImplementation((_name: string, operation: () => unknown) => operation());
  });

  it('treats duplicate running jobs as no-ops', async () => {
    mocks.find.mockResolvedValueOnce(job({ status: 'RUNNING' }));

    const result = await WorkerService.processJob('6f3bfa45-467b-4d2f-9b56-feb6f07f05ad');

    expect(result).toMatchObject({ status: 'duplicate', processed: false, jobStatus: 'RUNNING' });
    expect(mocks.claimQueued).not.toHaveBeenCalled();
  });

  it('fails jobs when the owner no longer has write access', async () => {
    mocks.find.mockResolvedValueOnce(job({ status: 'QUEUED' }));
    mocks.hasProjectPermission.mockResolvedValue(false);

    const result = await WorkerService.processJob('6f3bfa45-467b-4d2f-9b56-feb6f07f05ad');

    expect(result).toMatchObject({ status: 'failed', retryable: false });
    expect(mocks.fail).toHaveBeenCalledWith(
      '6f3bfa45-467b-4d2f-9b56-feb6f07f05ad',
      'The job owner no longer has permission to update this project.'
    );
  });

  it('requeues retryable Gemini failures without exceeding max attempts', async () => {
    const queued = job({ status: 'QUEUED', metadata: {} });
    mocks.find.mockResolvedValueOnce(queued).mockResolvedValueOnce(job({ status: 'RUNNING', metadata: { worker: { attempts: 1 } } }));
    mocks.hasProjectPermission.mockResolvedValue(true);
    mocks.claimQueued.mockResolvedValue({ count: 1 });
    mocks.generateAnalysis.mockRejectedValue(new mocks.MockAiServiceError('Gemini rate limit reached.', 'rate_limited'));

    const result = await WorkerService.processJob('6f3bfa45-467b-4d2f-9b56-feb6f07f05ad');

    expect(result).toMatchObject({ status: 'retry', retryable: true, attempts: 1, maxAttempts: 3 });
    expect(mocks.update).toHaveBeenCalledWith(
      '6f3bfa45-467b-4d2f-9b56-feb6f07f05ad',
      expect.objectContaining({ status: 'QUEUED', errorMessage: 'Gemini rate limit reached.' })
    );
  });

  it('stores final failure after the last retry attempt', async () => {
    const queued = job({ status: 'QUEUED', metadata: { worker: { attempts: 2 } } });
    mocks.find.mockResolvedValueOnce(queued).mockResolvedValueOnce(job({ status: 'RUNNING', metadata: { worker: { attempts: 3 } } }));
    mocks.hasProjectPermission.mockResolvedValue(true);
    mocks.claimQueued.mockResolvedValue({ count: 1 });
    mocks.generateAnalysis.mockRejectedValue(new mocks.MockAiServiceError('Gemini returned an unexpected response.', 'invalid_response'));

    const result = await WorkerService.processJob('6f3bfa45-467b-4d2f-9b56-feb6f07f05ad');

    expect(result).toMatchObject({ status: 'failed', retryable: false, attempts: 3, maxAttempts: 3 });
    expect(mocks.fail).toHaveBeenCalledWith(
      '6f3bfa45-467b-4d2f-9b56-feb6f07f05ad',
      'Gemini returned an unexpected response.'
    );
  });
});

function job(overrides: Record<string, unknown>) {
  return {
    id: '6f3bfa45-467b-4d2f-9b56-feb6f07f05ad',
    userId: '2a173b83-cf3d-4be9-a1cf-0604d0efe864',
    projectId: '30cc11f8-09a4-47e7-9a7f-b890550dc6fd',
    jobType: 'GenerateStartupAnalysis',
    status: 'QUEUED',
    progress: 0,
    startedAt: null,
    completedAt: null,
    failedAt: null,
    errorMessage: null,
    metadata: {},
    createdAt: new Date(),
    updatedAt: new Date(),
    project: {
      id: '30cc11f8-09a4-47e7-9a7f-b890550dc6fd',
      userId: '2a173b83-cf3d-4be9-a1cf-0604d0efe864',
      startupName: 'Test startup',
      slug: 'test-startup',
      tagline: 'Testing jobs',
      description: 'A test project for background job worker coverage.',
      industry: 'AI',
      country: 'US',
      startupStage: 'MVP',
      status: 'Draft',
      logoUrl: null,
      website: null,
      isFavorite: false,
      isArchived: false,
      deletedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    ...overrides,
  };
}
