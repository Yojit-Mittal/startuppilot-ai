import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  processJob: vi.fn(),
  logError: vi.fn(),
}));

vi.mock('@/services/jobs/worker-service', () => ({
  WorkerService: {
    processJob: mocks.processJob,
  },
}));

vi.mock('@/services/system', () => ({
  LoggingService: {
    error: mocks.logError,
  },
}));

vi.mock('@/repositories/job-repository', () => ({
  JobRepository: {
    create: vi.fn(),
    update: vi.fn(),
    findForUser: vi.fn(),
  },
}));

vi.mock('@/services/notifications', () => ({
  NotificationService: {
    info: vi.fn(),
  },
}));

import { JobQueueService } from '@/services/jobs/job-queue-service';

describe('JobQueueService dispatch', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    process.env = { ...originalEnv, NODE_ENV: 'test' };
    mocks.processJob.mockReset();
    mocks.logError.mockReset();
    global.fetch = vi.fn().mockResolvedValue({ ok: true, status: 202 }) as typeof fetch;
  });

  it('dispatches through QStash and forwards the worker authorization header', async () => {
    process.env.QSTASH_TOKEN = 'test-qstash-token';
    process.env.QSTASH_PUBLISH_URL = 'https://qstash.example.test/v2/publish/worker';
    process.env.JOB_WORKER_SECRET = 'test-worker-secret';

    await JobQueueService.dispatch('6f3bfa45-467b-4d2f-9b56-feb6f07f05ad');

    expect(fetch).toHaveBeenCalledWith(
      'https://qstash.example.test/v2/publish/worker',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-qstash-token',
          'Upstash-Forward-Authorization': 'Bearer test-worker-secret',
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({ jobId: '6f3bfa45-467b-4d2f-9b56-feb6f07f05ad' }),
      })
    );
    expect(mocks.processJob).not.toHaveBeenCalled();
  });

  it('dispatches directly to a configured worker URL with the worker secret', async () => {
    process.env.JOB_WORKER_URL = 'https://startup.example.test/api/jobs/process';
    process.env.JOB_WORKER_SECRET = 'test-worker-secret';

    await JobQueueService.dispatch('6f3bfa45-467b-4d2f-9b56-feb6f07f05ad');

    expect(fetch).toHaveBeenCalledWith(
      'https://startup.example.test/api/jobs/process',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-worker-secret',
          'Content-Type': 'application/json',
        }),
      })
    );
    expect(mocks.processJob).not.toHaveBeenCalled();
  });

  it('rejects production dispatch when no durable worker path is configured', async () => {
    process.env.NODE_ENV = 'production';
    delete process.env.JOB_WORKER_URL;
    delete process.env.JOB_WORKER_SECRET;
    delete process.env.QSTASH_TOKEN;
    delete process.env.QSTASH_PUBLISH_URL;

    await expect(JobQueueService.dispatch('6f3bfa45-467b-4d2f-9b56-feb6f07f05ad')).rejects.toThrow(
      'Production background jobs require'
    );
    expect(mocks.processJob).not.toHaveBeenCalled();
  });

  it('keeps the local development fallback for unconfigured workers', async () => {
    process.env.NODE_ENV = 'development';
    delete process.env.JOB_WORKER_URL;
    delete process.env.JOB_WORKER_SECRET;
    delete process.env.QSTASH_TOKEN;
    delete process.env.QSTASH_PUBLISH_URL;

    mocks.processJob.mockResolvedValue({ status: 'completed', processed: true });

    await JobQueueService.dispatch('6f3bfa45-467b-4d2f-9b56-feb6f07f05ad');

    expect(mocks.processJob).toHaveBeenCalledWith('6f3bfa45-467b-4d2f-9b56-feb6f07f05ad');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('retries local retryable jobs until the worker completes them', async () => {
    vi.useFakeTimers();
    process.env.NODE_ENV = 'development';
    delete process.env.JOB_WORKER_URL;
    delete process.env.JOB_WORKER_SECRET;
    delete process.env.QSTASH_TOKEN;
    delete process.env.QSTASH_PUBLISH_URL;
    mocks.processJob
      .mockResolvedValueOnce({ status: 'retry', processed: false, retryable: true, attempts: 1, maxAttempts: 3 })
      .mockResolvedValueOnce({ status: 'completed', processed: true });

    await JobQueueService.dispatch('6f3bfa45-467b-4d2f-9b56-feb6f07f05ad');
    await vi.advanceTimersByTimeAsync(1_000);

    expect(mocks.processJob).toHaveBeenCalledTimes(2);
    expect(mocks.processJob).toHaveBeenNthCalledWith(2, '6f3bfa45-467b-4d2f-9b56-feb6f07f05ad');
  });
});
